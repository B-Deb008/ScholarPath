<?php

require_once __DIR__ . '/../config/cors.php';

header('Content-Type: application/json; charset=utf-8');

session_start();

function respond($success, $message, $data = [], $status = 200)
{
    http_response_code($status);

    echo json_encode(
        array_merge([
            'success' => $success,
            'message' => $message
        ], $data),
        JSON_UNESCAPED_UNICODE |
        JSON_UNESCAPED_SLASHES |
        JSON_INVALID_UTF8_SUBSTITUTE
    );

    exit;
}

if (!isset($_SESSION['user_id'])) {
    respond(false, 'You are not logged in.', [], 401);
}

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    respond(false, 'Method not allowed.', [], 405);
}

function getParameter($name, $default = '')
{
    $value = $_GET[$name] ?? $default;

    if (!is_string($value) || strlen($value) > 200) {
        respond(false, 'Invalid search parameter.', [], 400);
    }

    return trim(strip_tags($value));
}

function cleanText($value)
{
    if (!is_string($value)) {
        return '';
    }

    $value = html_entity_decode(
        $value,
        ENT_QUOTES | ENT_HTML5,
        'UTF-8'
    );

    $value = strip_tags($value);

    $value = str_replace(
        ['**', '__'],
        '',
        $value
    );

    return trim($value);
}

function containsAny($text, $keywords)
{
    foreach ($keywords as $keyword) {
        if (stripos($text, $keyword) !== false) {
            return true;
        }
    }

    return false;
}

function normalizeHost($host)
{
    return preg_replace(
        '/^www[0-9]*\./i',
        '',
        strtolower(trim($host))
    );
}

function matchesDomain($host, $domains)
{
    $host = normalizeHost($host);

    foreach ($domains as $domain) {
        $domain = normalizeHost($domain);

        if (
            $host === $domain ||
            substr(
                $host,
                -strlen('.' . $domain)
            ) === '.' . $domain
        ) {
            return true;
        }
    }

    return false;
}

function getProviderDomain($host, $domains)
{
    $host = normalizeHost($host);
    $matchedDomain = '';

    foreach ($domains as $domain) {
        if (
            matchesDomain($host, [$domain]) &&
            strlen($domain) > strlen($matchedDomain)
        ) {
            $matchedDomain = $domain;
        }
    }

    return $matchedDomain !== ''
        ? $matchedDomain
        : $host;
}

function normalizeUrl($url)
{
    $parts = parse_url($url);

    if (!$parts || empty($parts['host'])) {
        return $url;
    }

    $host = normalizeHost($parts['host']);

    $path = rtrim(
        $parts['path'] ?? '',
        '/'
    );

    $query = [];

    if (!empty($parts['query'])) {
        parse_str($parts['query'], $query);

        foreach (array_keys($query) as $key) {
            if (
                stripos($key, 'utm_') === 0 ||
                in_array(strtolower($key), [
                    'fbclid',
                    'gclid',
                    'msclkid'
                ], true)
            ) {
                unset($query[$key]);
            }
        }

        ksort($query);
    }

    $port = isset($parts['port'])
        ? ':' . $parts['port']
        : '';

    $normalized =
        'https://' . $host . $port . $path;

    if (!empty($query)) {
        $normalized .= '?' . http_build_query($query);
    }

    return $normalized;
}

function normalizeTitle($title)
{
    $title = cleanText($title);

    if (function_exists('mb_strtolower')) {
        $title = mb_strtolower($title, 'UTF-8');
    } else {
        $title = strtolower($title);
    }

    $title = preg_replace(
        '/[^\p{L}\p{N}]+/u',
        ' ',
        $title
    );

    $title = preg_replace(
        '/\s+/u',
        ' ',
        $title ?? ''
    );

    return trim($title ?? '');
}

function getTitleYears($title)
{
    preg_match_all(
        '/\b20[0-9]{2}\b/',
        $title,
        $matches
    );

    if (empty($matches[0])) {
        return [];
    }

    return array_map(
        'intval',
        $matches[0]
    );
}

function hasOlderCycle($title, $currentYear)
{
    $years = getTitleYears($title);

    if (empty($years)) {
        return false;
    }

    return max($years) < $currentYear;
}

function calculateFreshnessScore(
    $title,
    $currentYear,
    $currentMonth
) {
    $years = getTitleYears($title);

    if (empty($years)) {
        return 0;
    }

    $latestYear = max($years);

    if ($latestYear === $currentYear + 1) {
        return 20;
    }

    if ($latestYear === $currentYear + 2) {
        return 10;
    }

    if ($latestYear === $currentYear) {
        return $currentMonth >= 9 ? -5 : 10;
    }

    if ($latestYear < $currentYear) {
        return -35;
    }

    return 0;
}

function isSecondaryResource($title, $url)
{
    $path = strtolower(
        parse_url($url, PHP_URL_PATH) ?? ''
    );

    $host = normalizeHost(
        parse_url($url, PHP_URL_HOST) ?? ''
    );

    if (preg_match(
        '~(?:^|[./_-])(?:blogs?|newsroom|press-release)(?:[./_-]|$)~i',
        $host
    )) {
        return true;
    }

    if (preg_match(
        '~/(?:blogs?|news|newsroom|press-releases?|stories|student-stories|testimonials|events)(?:/|$)~i',
        $path
    )) {
        return true;
    }

    if (preg_match(
        '~\b(?:student blog|international student blog|scholarship winners|past recipients|award recipients|award ceremony|success story|success stories|press release|results announcement|application results|annual report|student experience|interview with|meet our scholars)\b~i',
        $title
    )) {
        return true;
    }

    return false;
}

function isScholarshipResource($title, $description, $url)
{
    if (isSecondaryResource($title, $url)) {
        return false;
    }

    $awardPattern =
        '~\b(?:scholarships?|fellowships?|studentships?|bursar(?:y|ies)|financial aid|tuition waivers?|study grants?|education grants?|student funding|funding opportunities)\b~i';

    if (!preg_match($awardPattern, $title)) {
        return false;
    }

    if (preg_match(
        '~\b(?:research funding for staff|faculty research grants|conference grants|travel grants for researchers|postdoctoral fellowship)\b~i',
        $title
    )) {
        return false;
    }

    if (preg_match(
        '~\b(?:applications? (?:are |is )?(?:now )?closed|no longer accepting applications|scholarship discontinued)\b~i',
        $description
    )) {
        if (!preg_match(
            '~\b(?:reopen|next round|next application|upcoming application)\b~i',
            $description
        )) {
            return false;
        }
    }

    return true;
}

function getDegreePatterns()
{
    return [
        "Bachelor's" =>
            '~\b(?:bachelor|undergraduate|first degree|bsc|ba degree)\b~i',

        "Master's" =>
            '~\b(?:master|masters|msc|mba|postgraduate taught|ma degree)\b~i',

        'PhD' =>
            '~\b(?:phd|doctoral|doctorate|doctoral studies)\b~i'
    ];
}

function assessDegree($title, $description, $degree)
{
    $patterns = getDegreePatterns();

    if (!isset($patterns[$degree])) {
        return 'Not specified';
    }

    $selectedInTitle = preg_match(
        $patterns[$degree],
        $title
    );

    $selectedInText = preg_match(
        $patterns[$degree],
        $title . ' ' . $description
    );

    $otherInTitle = false;

    foreach ($patterns as $level => $pattern) {
        if (
            $level !== $degree &&
            preg_match($pattern, $title)
        ) {
            $otherInTitle = true;
        }
    }

    if ($otherInTitle && !$selectedInTitle) {
        return 'Mismatch';
    }

    if ($selectedInText) {
        return 'Matching evidence';
    }

    return 'Requires verification';
}

function getFieldKeywords()
{
    return [
        'Computer Science and Technology' => [
            'computer science',
            'information technology',
            'artificial intelligence',
            'machine learning',
            'software engineering',
            'software',
            'computing',
            'data science',
            'information systems',
            'cybersecurity',
            'computer engineering',
            'informatics'
        ],

        'Engineering' => [
            'engineering',
            'mechanical',
            'electrical',
            'civil engineering',
            'chemical engineering',
            'industrial engineering',
            'mechatronics'
        ],

        'Business and Management' => [
            'business',
            'management',
            'mba',
            'administration',
            'entrepreneurship',
            'commerce',
            'marketing'
        ],

        'Economics and Finance' => [
            'economics',
            'finance',
            'accounting',
            'banking',
            'econometrics'
        ],

        'Arts and Design' => [
            'arts',
            'design',
            'creative arts',
            'fine arts',
            'architecture',
            'visual arts',
            'fashion',
            'music'
        ],

        'Humanities' => [
            'humanities',
            'history',
            'literature',
            'philosophy',
            'languages',
            'linguistics',
            'cultural studies'
        ],

        'Social Sciences' => [
            'social science',
            'sociology',
            'psychology',
            'political science',
            'anthropology',
            'international relations',
            'development studies'
        ],

        'Natural Sciences' => [
            'natural science',
            'physics',
            'chemistry',
            'biology',
            'mathematics',
            'biotechnology',
            'earth science'
        ],

        'Medicine and Health Sciences' => [
            'medicine',
            'medical',
            'health sciences',
            'nursing',
            'pharmacy',
            'public health',
            'dentistry',
            'biomedical'
        ],

        'Education' => [
            'education',
            'teaching',
            'pedagogy',
            'educational studies'
        ],

        'Law' => [
            'law',
            'legal studies',
            'llm',
            'jurisprudence'
        ],

        'Agriculture and Environmental Sciences' => [
            'agriculture',
            'environmental science',
            'environment',
            'sustainability',
            'forestry',
            'climate',
            'food science'
        ]
    ];
}

function matchesFieldTerms($text, $terms)
{
    $text = normalizeTitle($text);
    foreach ($terms as $term) {
        $term = normalizeTitle($term);
        if ($term !== '' && preg_match(
            '~(?<![\p{L}\p{N}])' . preg_quote($term, '~') . '(?![\p{L}\p{N}])~u',
            $text
        )) {
            return true;
        }
    }
    return false;
}

function assessField($title, $description, $field)
{
    if ($field === '' || $field === 'All Fields') {
        return 'Not specified';
    }

    $groups = getFieldKeywords();
    $groups['Medicine and Health Sciences'][] = 'veterinary sciences';
    $groups['Medicine and Health Sciences'][] = 'veterinary medicine';
    $groups['Agriculture and Environmental Sciences'][] = 'animal science';
    $groups['Social Sciences'][] = 'social sciences';
    $groups['Natural Sciences'][] = 'natural sciences';
    $keywords = $groups[$field] ?? [$field];

    // Restrict hard exclusions to explicit academic units or eligibility wording.
    $scopePattern = '~\b(?:graduate school of|school of|faculty of|department of|college of|students (?:studying|majoring) in|(?:exclusively|only) for students in|(?:exclusively|only) open to students in)\s+([^|;.!?]+)~i';
    $scopes = [];
    preg_match_all($scopePattern, $title, $matches);
    $scopes = $matches[1] ?? [];
    $knownScope = false;
    $matchingScope = false;
    foreach ($scopes as $scope) {
        if (matchesFieldTerms($scope, $keywords)) {
            $matchingScope = true;
        }
        foreach ($groups as $terms) {
            if (matchesFieldTerms($scope, $terms)) {
                $knownScope = true;
            }
        }
    }

    if ($matchingScope) {
        return 'Matching evidence';
    }
    // Custom fields and overlapping disciplines are kept for verification.
    if ($knownScope && isset($groups[$field]) &&
        !matchesFieldTerms($title, $keywords)) {
        $related = [
            'Computer Science and Technology' => ['engineering', 'mathematics', 'informatics'],
            'Engineering' => ['computer science', 'computing', 'physics', 'architecture'],
            'Natural Sciences' => ['engineering', 'medicine', 'veterinary sciences', 'veterinary medicine', 'agriculture'],
            'Agriculture and Environmental Sciences' => ['veterinary sciences', 'veterinary medicine', 'biology'],
            'Medicine and Health Sciences' => ['biology', 'psychology', 'biotechnology'],
            'Social Sciences' => ['economics', 'education', 'law', 'humanities'],
            'Economics and Finance' => ['business', 'management', 'social sciences'],
            'Business and Management' => ['economics', 'finance'],
            'Arts and Design' => ['humanities', 'architecture'],
            'Humanities' => ['arts', 'social sciences'],
            'Education' => ['social sciences', 'humanities'],
            'Law' => ['social sciences', 'political science']
        ];
        if (!matchesFieldTerms(implode(' ', $scopes), $related[$field] ?? [])) {
            return 'Mismatch';
        }
    }

    if (matchesFieldTerms($title . ' ' . $description, [
        'all disciplines', 'all subjects', 'all fields of study',
        'any discipline', 'any subject', 'all academic disciplines'
    ])) {
        return 'Broad academic eligibility';
    }
    if (matchesFieldTerms($title . ' ' . $description, $keywords)) {
        return 'Matching evidence';
    }
    return 'Requires verification';
}

function splitEvidenceSentences($text)
{
    $text = preg_replace(
        '/\s+/u',
        ' ',
        trim($text)
    );

    if (!$text) {
        return [];
    }

    $sentences = preg_split(
        '/(?<=[.!?;])\s+/u',
        $text,
        -1,
        PREG_SPLIT_NO_EMPTY
    );

    return is_array($sentences)
        ? $sentences
        : [$text];
}

function classifyFunding($title, $description)
{
    $sentences = splitEvidenceSentences(
        $description
    );

    $fullEvidence = '';
    $partialEvidence = '';
    $tuitionEvidence = '';

    $fullTuitionPattern =
        '~\b(?:full tuition(?: fees?)?|100\s*% (?:of )?(?:the )?tuition(?: fees?)?|all tuition fees|entire tuition fee|tuition fees in full|tuition fee and living expenses|tuition fees and living expenses)\b~i';

    $livingPattern =
        '~\b(?:living allowance|living expenses|living costs|monthly stipend|maintenance allowance|subsistence allowance|monthly living grant)\b~i';

    $coveragePattern =
        '~\b(?:covers?|includes?|provides?|pays?|funds?|comprises?|consists of|receive|receives|awarded)\b~i';

    $negativeLivingPattern =
        '~\b(?:does not cover (?:the )?(?:living|accommodation)|doesn.t cover (?:the )?(?:living|accommodation)|living (?:costs|expenses) (?:are )?not (?:covered|included)|no living allowance|without (?:a )?stipend|does not include (?:a )?(?:living allowance|stipend)|tuition[- ]only|tuition fees only|not fully funded)\b~i';

    $partialPattern =
        '~\b(?:partially funded|partial funding|partial scholarships?|partial tuition|tuition discounts?|tuition fee reduction|(?:25|30|40|50|60|70|75|80|90)\s*% (?:of )?(?:the )?tuition)\b~i';

    $uncertaintyPattern =
        '~\b(?:may cover|may include|might cover|depending on|up to|some scholarships|other scholarships|another scholarship|separate scholarship|additional scholarship)\b~i';

    $negativeLiving = false;
    $explicitPartial = false;

    foreach ($sentences as $sentence) {

        if (preg_match(
            $negativeLivingPattern,
            $sentence
        )) {
            $negativeLiving = true;
            $partialEvidence = $sentence;
        }

        if (preg_match(
            $partialPattern,
            $sentence
        )) {
            $explicitPartial = true;
            $partialEvidence = $sentence;
        }

        $hasFullTuition = preg_match(
            $fullTuitionPattern,
            $sentence
        );

        $hasLivingCoverage = preg_match(
            $livingPattern,
            $sentence
        );

        $hasCoverageStatement = preg_match(
            $coveragePattern,
            $sentence
        );

        $hasUncertainty = preg_match(
            $uncertaintyPattern,
            $sentence
        );

        if (
            $hasFullTuition &&
            $hasCoverageStatement &&
            !$hasUncertainty
        ) {
            $tuitionEvidence = $sentence;
        }

        if (
            $hasFullTuition &&
            $hasLivingCoverage &&
            $hasCoverageStatement &&
            !$hasUncertainty &&
            !preg_match(
                $negativeLivingPattern,
                $sentence
            ) &&
            !preg_match(
                $partialPattern,
                $sentence
            )
        ) {
            $fullEvidence = $sentence;
        }
    }

    if (
        $fullEvidence !== '' &&
        ($negativeLiving || $explicitPartial)
    ) {
        return [
            'category' => 'Unknown',
            'evidence' => '',
            'reason' =>
                'Conflicting funding information in the available excerpt.'
        ];
    }

    if (
        $fullEvidence !== '' &&
        !$negativeLiving &&
        !$explicitPartial
    ) {
        return [
            'category' => 'Fully Funded',
            'evidence' => $fullEvidence,
            'reason' =>
                'The excerpt indicates tuition and living-cost coverage.'
        ];
    }

    if ($negativeLiving || $explicitPartial) {
        return [
            'category' => 'Partially Funded',
            'evidence' => $partialEvidence,
            'reason' =>
                'The excerpt indicates limited or partial financial coverage.'
        ];
    }

    if ($tuitionEvidence !== '') {
        return [
            'category' => 'Tuition Coverage',
            'evidence' => $tuitionEvidence,
            'reason' =>
                'Tuition coverage is mentioned, but living-cost coverage is not established.'
        ];
    }

    return [
        'category' => 'Unknown',
        'evidence' => '',
        'reason' =>
            'Insufficient evidence to determine funding coverage.'
    ];
}

function matchesFundingPreference(
    $classification,
    $funding
) {
    $category = $classification['category'];

    if (
        $funding === '' ||
        $funding === 'All Funding Types'
    ) {
        return true;
    }

    if ($funding === 'Fully Funded') {
        return in_array($category, ['Fully Funded', 'Unknown', 'Tuition Coverage'], true);
    }

    if ($funding === 'Partially Funded') {
        return in_array($category, ['Partially Funded', 'Unknown', 'Tuition Coverage'], true);
    }

    if ($funding === 'Tuition Only') {
        return in_array($category, ['Tuition Only', 'Tuition Coverage', 'Unknown', 'Partially Funded'], true);
    }

    return false;
}

function assessApplicationStatus($description)
{
    if (preg_match(
        '~\b(?:applications? (?:are |is )?(?:now )?closed|application period has ended|deadline has passed|no longer accepting applications)\b~i',
        $description
    )) {
        return 'Closure mentioned - verify cycle';
    }

    return 'Requires verification';
}

function getOpportunityKey($title)
{
    $normalized = normalizeTitle($title);

    $knownOpportunities = [
        'swedish-institute-global-professionals' => [
            'scholarship for global professionals',
            'scholarships for global professionals',
            'si scholarship for global professionals',
            'si scholarships for global professionals'
        ],

        'daad-erp-study-scholarship' => [
            'erp study scholarship',
            'erp study scholarships'
        ],

        'chevening-scholarship' => [
            'chevening scholarship',
            'chevening scholarships'
        ],

        'gates-cambridge-scholarship' => [
            'gates cambridge scholarship',
            'gates cambridge scholarships'
        ],

        'stipendium-hungaricum' => [
            'stipendium hungaricum'
        ],

        'rhodes-scholarship' => [
            'rhodes scholarship',
            'rhodes scholarships'
        ],

        'knight-hennessy-scholars' => [
            'knight hennessy scholars',
            'knight hennessy scholarship'
        ]
    ];

    foreach ($knownOpportunities as $key => $aliases) {
        if (containsAny($normalized, $aliases)) {
            return $key;
        }
    }

    return '';
}

function getOriginalProvider($opportunityKey)
{
    $providers = [
        'swedish-institute-global-professionals' =>
            'si.se',

        'daad-erp-study-scholarship' =>
            'daad.de',

        'chevening-scholarship' =>
            'chevening.org',

        'gates-cambridge-scholarship' =>
            'gatescambridge.org',

        'stipendium-hungaricum' =>
            'stipendiumhungaricum.hu',

        'rhodes-scholarship' =>
            'rhodeshouse.ox.ac.uk',

        'knight-hennessy-scholars' =>
            'knight-hennessy.stanford.edu'
    ];

    return $providers[$opportunityKey] ?? '';
}

function normalizeOpportunityTitle($title)
{
    $title = normalizeTitle($title);

    $title = preg_replace(
        '/^(?:pdf|docx?)\s+/i',
        '',
        $title
    );

    $title = preg_replace(
        '/\s+(?:pdf|docx?)$/i',
        '',
        $title
    );

    $title = preg_replace(
        '/\bscholarships\b/i',
        'scholarship',
        $title
    );

    $title = preg_replace(
        '/\s+/u',
        ' ',
        $title
    );

    return trim($title);
}

function calculateRelevance(
    $title,
    $description,
    $url,
    $country,
    $degreeMatch,
    $fieldMatch,
    $classification,
    $search,
    $recognizedSource,
    $originalProvider,
    $apiScore,
    $currentYear,
    $currentMonth
) {
    $text = $title . ' ' . $description;

    $score = max(
        0,
        min(1, $apiScore)
    ) * 40;

    if ($recognizedSource) {
        $score += 40;
    }

    if ($originalProvider) {
        $score += 35;
    }

    if ($degreeMatch === 'Matching evidence') {
        $score += 20;
    }

    if ($fieldMatch === 'Matching evidence') {
        $score += 18;
    }

    if ($fieldMatch === 'Broad academic eligibility') {
        $score += 15;
    }

    if ($classification['category'] !== 'Unknown') {
        $score += 10;
    }

    if (containsAny($text, [
        'international students',
        'international applicants',
        'international candidates',
        'foreign students',
        'overseas students',
        'international graduates'
    ])) {
        $score += 8;
    }

    if (
        $country !== '' &&
        $country !== 'All Countries' &&
        stripos($text, $country) !== false
    ) {
        $score += 8;
    }

    if ($search !== '') {
        if (stripos($title, $search) !== false) {
            $score += 20;
        } elseif (stripos($text, $search) !== false) {
            $score += 10;
        }
    }

    if (containsAny($title, [
        'how to apply',
        'application guidelines',
        'application instructions',
        'application form',
        'frequently asked questions'
    ])) {
        $score -= 10;
    }

    $path = parse_url(
        $url,
        PHP_URL_PATH
    ) ?? '';

    if (preg_match('/\.pdf$/i', $path)) {
        $score -= 8;
    }

    if (!$recognizedSource && containsAny($title, [
        'top 10',
        'top 20',
        'top 50',
        'best scholarships',
        'list of scholarships'
    ])) {
        $score -= 20;
    }

    $score += calculateFreshnessScore(
        $title,
        $currentYear,
        $currentMonth
    );

    return round($score, 4);
}

$country = getParameter('country');
$degree = getParameter('degree');
$field = getParameter('field');
$funding = getParameter('funding');
$search = getParameter('search');

$allowedDegrees = [
    '',
    'All Degrees',
    "Bachelor's",
    "Master's",
    'PhD'
];

$allowedFunding = [
    '',
    'All Funding Types',
    'Fully Funded',
    'Partially Funded',
    'Tuition Only'
];

if (!in_array($degree, $allowedDegrees, true)) {
    respond(false, 'Invalid degree level.', [], 400);
}

if (!in_array($funding, $allowedFunding, true)) {
    respond(false, 'Invalid funding type.', [], 400);
}

$currentYear = (int) date('Y');
$currentMonth = (int) date('n');
$nextYear = $currentYear + 1;

$officialDomains = [
    'Germany' => [
        'daad.de',
        'study-in-germany.de',
        'tum.de',
        'uni-heidelberg.de',
        'rwth-aachen.de',
        'fu-berlin.de',
        'hu-berlin.de',
        'lmu.de',
        'kas.de',
        'boell.de'
    ],

    'United Kingdom' => [
        'chevening.org',
        'cscuk.fcdo.gov.uk',
        'study-uk.britishcouncil.org',
        'ox.ac.uk',
        'cam.ac.uk',
        'imperial.ac.uk',
        'ucl.ac.uk',
        'ed.ac.uk',
        'manchester.ac.uk',
        'gatescambridge.org'
    ],

    'Canada' => [
        'educanada.ca',
        'canada.ca',
        'utoronto.ca',
        'ubc.ca',
        'mcgill.ca',
        'ualberta.ca',
        'uwaterloo.ca',
        'mcmaster.ca',
        'uottawa.ca'
    ],

    'Japan' => [
        'studyinjapan.go.jp',
        'mext.go.jp',
        'jasso.go.jp',
        'u-tokyo.ac.jp',
        'kyoto-u.ac.jp',
        'osaka-u.ac.jp',
        'waseda.jp',
        'keio.ac.jp',
        'tohoku.ac.jp'
    ],

    'Australia' => [
        'dfat.gov.au',
        'studyaustralia.gov.au',
        'education.gov.au',
        'unimelb.edu.au',
        'sydney.edu.au',
        'anu.edu.au',
        'monash.edu',
        'unsw.edu.au',
        'uq.edu.au'
    ],

    'United States' => [
        'educationusa.state.gov',
        'foreign.fulbrightonline.org',
        'harvard.edu',
        'stanford.edu',
        'mit.edu',
        'yale.edu',
        'princeton.edu',
        'columbia.edu',
        'cornell.edu',
        'berkeley.edu'
    ],

    'Sweden' => [
        'si.se',
        'studyinsweden.se',
        'lunduniversity.lu.se',
        'lu.se',
        'uu.se',
        'kth.se',
        'chalmers.se',
        'su.se'
    ],

    'Netherlands' => [
        'studyinnl.org',
        'uva.nl',
        'tudelft.nl',
        'universiteitleiden.nl',
        'uu.nl',
        'rug.nl',
        'eur.nl',
        'maastrichtuniversity.nl'
    ],

    'France' => [
        'campusfrance.org',
        'sciencespo.fr',
        'sorbonne-universite.fr',
        'universite-paris-saclay.fr',
        'polytechnique.edu'
    ],

    'South Korea' => [
        'studyinkorea.go.kr',
        'kaist.ac.kr',
        'snu.ac.kr',
        'yonsei.ac.kr',
        'korea.ac.kr'
    ],

    'China' => [
        'campuschina.org',
        'csc.edu.cn',
        'tsinghua.edu.cn',
        'pku.edu.cn',
        'fudan.edu.cn'
    ],

    'Hungary' => [
        'stipendiumhungaricum.hu',
        'tka.hu',
        'elte.hu',
        'bme.hu'
    ],

    'Italy' => [
        'studyinitaly.esteri.it',
        'esteri.it',
        'polimi.it',
        'unibo.it',
        'unipd.it'
    ],

    'Switzerland' => [
        'sbfi.admin.ch',
        'ethz.ch',
        'epfl.ch',
        'uzh.ch',
        'unige.ch'
    ],

    'New Zealand' => [
        'nzscholarships.govt.nz',
        'auckland.ac.nz',
        'otago.ac.nz',
        'wgtn.ac.nz'
    ],

    'Turkey' => [
        'turkiyeburslari.gov.tr',
        'ytb.gov.tr',
        'metu.edu.tr',
        'bilkent.edu.tr'
    ],

    'Romania' => [
        'studyinromania.gov.ro',
        'mae.ro'
    ],

    'Singapore' => [
        'a-star.edu.sg',
        'nus.edu.sg',
        'ntu.edu.sg',
        'smu.edu.sg'
    ],

    'Belgium' => [
        'vliruos.be',
        'ares-ac.be',
        'kuleuven.be',
        'ugent.be'
    ],

    'Finland' => [
        'studyinfinland.fi',
        'helsinki.fi',
        'aalto.fi',
        'tuni.fi'
    ],

    'Europe' => [
        'erasmus-plus.ec.europa.eu',
        'eacea.ec.europa.eu'
    ]
];

$additionalRecognizedDomains = [
    'mastercardfdn.org',
    'rotary.org',
    'worldbank.org',
    'adb.org',
    'schwarzmanscholars.org',
    'rhodeshouse.ox.ac.uk',
    'knight-hennessy.stanford.edu'
];

$globalDiscoveryDomains = [
    'daad.de',
    'chevening.org',
    'cscuk.fcdo.gov.uk',
    'erasmus-plus.ec.europa.eu',
    'eacea.ec.europa.eu',
    'educanada.ca',
    'studyinjapan.go.jp',
    'mext.go.jp',
    'dfat.gov.au',
    'studyaustralia.gov.au',
    'foreign.fulbrightonline.org',
    'si.se',
    'studyinnl.org',
    'campusfrance.org',
    'studyinkorea.go.kr',
    'campuschina.org',
    'stipendiumhungaricum.hu',
    'studyinitaly.esteri.it',
    'sbfi.admin.ch',
    'nzscholarships.govt.nz',
    'turkiyeburslari.gov.tr',
    'studyinromania.gov.ro',
    'a-star.edu.sg',
    'vliruos.be',
    'studyinfinland.fi',
    'worldbank.org',
    'adb.org',
    'mastercardfdn.org',
    'gatescambridge.org',
    'rhodeshouse.ox.ac.uk',
    'knight-hennessy.stanford.edu'
];

$knownDomains = $additionalRecognizedDomains;

foreach ($officialDomains as $domains) {
    $knownDomains = array_merge(
        $knownDomains,
        $domains
    );
}

$knownDomains = array_values(
    array_unique($knownDomains)
);

$blockedDomains = [
    'facebook.com',
    'fb.com',
    'instagram.com',
    'tiktok.com',
    'twitter.com',
    'x.com',
    'linkedin.com',
    'reddit.com',
    'pinterest.com',
    'youtube.com',
    'youtu.be',
    'threads.net',
    'threads.com',
    'quora.com',
    'telegram.org',
    't.me',
    'whatsapp.com',
    'medium.com',
    'beehiiv.com',
    'blogspot.com',
    'wordpress.com'
];

$selectedDomains = [];
$sourceMode = 'official';

$normalizedCountry = strtolower(
    trim($country)
);

$countryAliases = [
    'korea' => 'south korea',
    'republic of korea' => 'south korea',
    'usa' => 'united states',
    'us' => 'united states',
    'uk' => 'united kingdom',
    'turkiye' => 'turkey',
    'türkiye' => 'turkey'
];

$normalizedCountry =
    $countryAliases[$normalizedCountry]
    ?? $normalizedCountry;

if (
    $country === '' ||
    $normalizedCountry === 'all countries'
) {
    $selectedDomains = $globalDiscoveryDomains;

} elseif ($normalizedCountry === 'europe') {

    $europeanCountries = [
        'Europe',
        'Germany',
        'United Kingdom',
        'Sweden',
        'Netherlands',
        'France',
        'Hungary',
        'Italy',
        'Switzerland',
        'Romania',
        'Belgium',
        'Finland'
    ];

    foreach ($europeanCountries as $destination) {
        $selectedDomains = array_merge(
            $selectedDomains,
            $officialDomains[$destination]
        );
    }

} else {

    foreach ($officialDomains as $destination => $domains) {
        if (
            strtolower($destination) ===
            $normalizedCountry
        ) {
            $selectedDomains = $domains;
            break;
        }
    }

    if (empty($selectedDomains)) {
        $sourceMode = 'extended';
    }
}

$selectedDomains = array_values(
    array_unique($selectedDomains)
);

$queryParts = [
    'International student scholarship opportunities'
];

if (
    $country !== '' &&
    $normalizedCountry !== 'all countries'
) {
    $queryParts[] = 'in ' . $country;
}

if (
    $degree !== '' &&
    $degree !== 'All Degrees'
) {
    $queryParts[] = $degree . ' degree';
}

if (
    $field !== '' &&
    $field !== 'All Fields'
) {
    $queryParts[] = $field;
}

if ($funding === 'Fully Funded') {
    $queryParts[] =
        'scholarship funding';
}

if ($funding === 'Partially Funded') {
    $queryParts[] =
        'scholarship funding';
}

if ($funding === 'Tuition Only') {
    $queryParts[] = 'tuition fee waiver scholarship';
}

if ($search !== '') {
    $queryParts[] = $search;
}

if ($currentMonth >= 9) {
    $queryParts[] =
        $nextYear . ' ' . ($nextYear + 1);
} else {
    $queryParts[] =
        $currentYear . ' ' . $nextYear;
}

$queryParts[] =
    'official scholarship application eligibility benefits';

$query = implode(
    ' ',
    $queryParts
);

$privateDirectory =
    'D:/xampp/scholarpath-private';

$keyPath =
    $privateDirectory . '/tavily.txt';

$cacheDirectory =
    $privateDirectory . '/scholarship-cache';

if (!is_dir($cacheDirectory)) {
    if (
        !mkdir($cacheDirectory, 0700, true) &&
        !is_dir($cacheDirectory)
    ) {
        respond(
            false,
            'Unable to initialize search cache.',
            [],
            500
        );
    }
}

$cacheVersion = 'scholarship-search-v8';

$cacheKey = hash(
    'sha256',
    $cacheVersion .
    '|' .
    strtolower($query) . '|' . $funding .
    '|' .
    $sourceMode .
    '|' .
    implode(',', $selectedDomains)
);

$cacheFile =
    $cacheDirectory . '/' . $cacheKey . '.json';

$cacheDuration = 86400;

if (is_file($cacheFile)) {

    $cachedData = json_decode(
        file_get_contents($cacheFile),
        true
    );

    if (
        is_array($cachedData) &&
        isset($cachedData['results']) &&
        is_array($cachedData['results']) &&
        !empty($cachedData['results']) &&
        time() - filemtime($cacheFile) < $cacheDuration
    ) {
        respond(
            true,
            'Scholarships retrieved successfully.',
            [
                'query' => $query,
                'cached' => true,
                'source_mode' => $sourceMode,
                'results' => $cachedData['results'],
                'total' => count($cachedData['results'])
            ]
        );
    }
}

if (!is_readable($keyPath)) {
    respond(
        false,
        'Scholarship search is not configured.',
        [],
        500
    );
}

$apiKey = trim(
    file_get_contents($keyPath)
);

if ($apiKey === '') {
    respond(
        false,
        'Scholarship API key is missing.',
        [],
        500
    );
}

if (
    isset($_SESSION['last_scholarship_search']) &&
    time() - $_SESSION['last_scholarship_search'] < 5
) {
    respond(
        false,
        'Please wait a few seconds before searching again.',
        [],
        429
    );
}

$today = date('Y-m-d');

if (
    !isset($_SESSION['scholarship_search_date']) ||
    $_SESSION['scholarship_search_date'] !== $today
) {
    $_SESSION['scholarship_search_date'] = $today;
    $_SESSION['scholarship_search_count'] = 0;
}

if ($_SESSION['scholarship_search_count'] >= 20) {
    respond(
        false,
        'Daily scholarship search limit reached for this session.',
        [],
        429
    );
}

$quotaFile =
    $privateDirectory . '/tavily-usage.json';

$quotaHandle = fopen(
    $quotaFile,
    'c+'
);

if (!$quotaHandle) {
    respond(
        false,
        'Unable to check search quota.',
        [],
        500
    );
}

if (!flock($quotaHandle, LOCK_EX)) {

    fclose($quotaHandle);

    respond(
        false,
        'Unable to check search quota.',
        [],
        500
    );
}

$quota = json_decode(
    stream_get_contents($quotaHandle),
    true
);

$currentQuotaMonth = date('Y-m');

if (
    !is_array($quota) ||
    ($quota['month'] ?? '') !== $currentQuotaMonth
) {
    $quota = [
        'month' => $currentQuotaMonth,
        'requests' => 0
    ];
}

if (($quota['requests'] ?? 0) >= 800) {

    flock($quotaHandle, LOCK_UN);
    fclose($quotaHandle);

    respond(
        false,
        'Monthly scholarship search limit reached.',
        [],
        429
    );
}

$quota['requests']++;

rewind($quotaHandle);

ftruncate($quotaHandle, 0);

fwrite(
    $quotaHandle,
    json_encode($quota)
);

fflush($quotaHandle);

flock($quotaHandle, LOCK_UN);

fclose($quotaHandle);

$_SESSION['last_scholarship_search'] = time();

$_SESSION['scholarship_search_count']++;

session_write_close();

$requestData = [
    'query' => $query,

    'search_depth' => 'basic',

    'max_results' => 20,

    'include_answer' => false,

    'include_raw_content' => false,

    'exclude_domains' => $blockedDomains
];

if (!empty($selectedDomains)) {
    $requestData['include_domains'] =
        $selectedDomains;
}

$ch = curl_init(
    'https://api.tavily.com/search'
);

curl_setopt_array($ch, [

    CURLOPT_RETURNTRANSFER => true,

    CURLOPT_POST => true,

    CURLOPT_HTTPHEADER => [
        'Authorization: Bearer ' . $apiKey,
        'Content-Type: application/json'
    ],

    CURLOPT_POSTFIELDS => json_encode(
        $requestData
    ),

    CURLOPT_CONNECTTIMEOUT => 10,

    CURLOPT_TIMEOUT => 30
]);

$response = curl_exec($ch);

$status = curl_getinfo(
    $ch,
    CURLINFO_HTTP_CODE
);

$curlError = curl_error($ch);

curl_close($ch);

if ($response === false) {

    error_log(
        'Tavily connection error: ' . $curlError
    );

    respond(
        false,
        'Unable to connect to scholarship search.',
        [],
        502
    );
}

if ($status !== 200) {

    error_log(
        'Tavily HTTP status: ' . $status
    );

    respond(
        false,
        'Scholarship search is temporarily unavailable.',
        [],
        $status === 429 ? 429 : 502
    );
}

$responseData = json_decode(
    $response,
    true
);

if (
    !is_array($responseData) ||
    !isset($responseData['results']) ||
    !is_array($responseData['results'])
) {
    respond(
        false,
        'Invalid scholarship search response.',
        [],
        502
    );
}

$candidates = [];

foreach ($responseData['results'] as $item) {

    if (!is_array($item)) {
        continue;
    }

    $url = $item['url'] ?? '';

    if (
        !is_string($url) ||
        !filter_var($url, FILTER_VALIDATE_URL) ||
        strtolower(
            parse_url($url, PHP_URL_SCHEME) ?? ''
        ) !== 'https'
    ) {
        continue;
    }

    $host = normalizeHost(
        parse_url($url, PHP_URL_HOST) ?? ''
    );

    if ($host === '') {
        continue;
    }

    if (matchesDomain(
        $host,
        $blockedDomains
    )) {
        continue;
    }

    $recognizedSource = matchesDomain(
        $host,
        $knownDomains
    );

    if (
        $sourceMode === 'official' &&
        !matchesDomain($host, $selectedDomains)
    ) {
        continue;
    }

    $title = cleanText(
        $item['title'] ?? ''
    );

    $description = cleanText(
        $item['content'] ?? ''
    );

    if (
        $title === '' ||
        $description === ''
    ) {
        continue;
    }

    if (!isScholarshipResource(
        $title,
        $description,
        $url
    )) {
        continue;
    }

    if (hasOlderCycle(
        $title,
        $currentYear
    )) {
        continue;
    }

    $degreeMatch = assessDegree(
        $title,
        $description,
        $degree
    );

    if ($degreeMatch === 'Mismatch') {
        continue;
    }

    $fieldMatch = assessField(
        $title,
        $description,
        $field
    );

    if ($fieldMatch === 'Mismatch') {
        continue;
    }

    $classification = classifyFunding(
        $title,
        $description
    );

    if (!matchesFundingPreference(
        $classification,
        $funding
    )) {
        continue;
    }

    if ($funding === 'Tuition Only') {
        $text = $title . ' ' . $description;
        $tuitionMention = preg_match('~\b(?:tuition|fee waivers?|fee exemptions?)\b~i', $text);
        $livingSupport = preg_match('~\b(?:living allowance|monthly stipend|maintenance allowance|living expenses|living costs|accommodation allowance|stipend)\b~i', $text);
        $explicitTuitionOnly = preg_match('~\b(?:tuition[- ]only|tuition fees only|only covers tuition|no living allowance|no stipend|does not cover living (?:costs|expenses))\b~i', $text);
        if (!$tuitionMention || ($livingSupport && !$explicitTuitionOnly)) {
            continue;
        }
        if ($explicitTuitionOnly) {
            $classification['category'] = 'Tuition Only';
            $classification['reason'] = 'Tuition-only wording found; verify actual award coverage.';
        }
    }

    $applicationStatus = assessApplicationStatus(
        $description
    );

    $normalizedUrl = normalizeUrl(
        $url
    );

    $providerDomain = getProviderDomain(
        $host,
        $knownDomains
    );

    $normalizedTitle = normalizeOpportunityTitle(
        $title
    );

    $opportunityKey = getOpportunityKey(
        $title
    );

    $originalProviderDomain = getOriginalProvider(
        $opportunityKey
    );

    $isOriginalProvider =
        $originalProviderDomain !== '' &&
        matchesDomain(
            $host,
            [$originalProviderDomain]
        );

    $apiScore = (float) (
        $item['score'] ?? 0
    );

    $rankingScore = calculateRelevance(
        $title,
        $description,
        $url,
        $country,
        $degreeMatch,
        $fieldMatch,
        $classification,
        $search,
        $recognizedSource,
        $isOriginalProvider,
        $apiScore,
        $currentYear,
        $currentMonth
    );

    if ($funding !== '' && $funding !== 'All Funding Types' &&
        $classification['category'] === $funding) {
        $rankingScore += 60;
    }

    if ($funding === 'Tuition Only' && $classification['category'] === 'Tuition Only') {
        $rankingScore += 30;
    }

    $candidates[] = [

        'id' => 'scholarship-' . substr(
            hash('sha256', $normalizedUrl),
            0,
            20
        ),

        'title' => $title,

        'description' => $description,

        'url' => $url,

        'source' => $host,

        'recognized_source' => $recognizedSource,

        'source_type' => $recognizedSource
            ? 'Recognized scholarship source'
            : 'External web source',

        'search_relevance' => round(
            $apiScore,
            4
        ),

        'funding_evidence_category' =>
            $classification['category'],

        'funding_evidence' =>
            $classification['evidence'],

        'funding_evidence_reason' =>
            $classification['reason'],

        'degree_match' =>
            $degreeMatch,

        'field_match' =>
            $fieldMatch,

        'application_status' =>
            $applicationStatus,

        'verification_status' =>
            'Requires verification',

        'retrieved_at' => gmdate('c'),

        '_normalized_url' =>
            $normalizedUrl,

        '_normalized_title' =>
            $normalizedTitle,

        '_provider_domain' =>
            $providerDomain,

        '_opportunity_key' =>
            $opportunityKey,

        '_original_provider' =>
            $isOriginalProvider,

        '_ranking_score' =>
            $rankingScore
    ];
}

usort($candidates, function ($a, $b) {

    if (
        $a['recognized_source'] !==
        $b['recognized_source']
    ) {
        return (int) $b['recognized_source']
            <=> (int) $a['recognized_source'];
    }

    if (
        $a['_original_provider'] !==
        $b['_original_provider']
    ) {
        return (int) $b['_original_provider']
            <=> (int) $a['_original_provider'];
    }

    return $b['_ranking_score']
        <=> $a['_ranking_score'];
});

$results = [];

$seenUrls = [];

$seenTitles = [];

$seenOpportunities = [];

$providerCounts = [];

foreach ($candidates as $candidate) {

    $urlKey =
        $candidate['_normalized_url'];

    $providerKey =
        $candidate['_provider_domain'];

    $titleKey =
        $providerKey .
        '|' .
        $candidate['_normalized_title'];

    $opportunityKey =
        $candidate['_opportunity_key'];

    if (isset($seenUrls[$urlKey])) {
        continue;
    }

    if (isset($seenTitles[$titleKey])) {
        continue;
    }

    if (
        $opportunityKey !== '' &&
        isset($seenOpportunities[$opportunityKey])
    ) {
        continue;
    }

    $isGeneralSearch =
        $country === '' ||
        $normalizedCountry === 'all countries';

    if (
        $isGeneralSearch &&
        $search === '' &&
        ($providerCounts[$providerKey] ?? 0) >= 3
    ) {
        continue;
    }

    $seenUrls[$urlKey] = true;

    $seenTitles[$titleKey] = true;

    if ($opportunityKey !== '') {
        $seenOpportunities[$opportunityKey] = true;
    }

    $providerCounts[$providerKey] =
        ($providerCounts[$providerKey] ?? 0) + 1;

    unset(
        $candidate['_normalized_url'],
        $candidate['_normalized_title'],
        $candidate['_provider_domain'],
        $candidate['_opportunity_key'],
        $candidate['_original_provider'],
        $candidate['_ranking_score']
    );

    $results[] = $candidate;

    if (count($results) >= 10) {
        break;
    }
}

$cacheData = json_encode(
    [
        'results' => $results
    ],
    JSON_UNESCAPED_UNICODE |
    JSON_UNESCAPED_SLASHES |
    JSON_INVALID_UTF8_SUBSTITUTE
);

if ($cacheData !== false && !empty($results)) {
    file_put_contents(
        $cacheFile,
        $cacheData,
        LOCK_EX
    );
}

respond(
    true,
    'Scholarships retrieved successfully.',
    [
        'query' => $query,

        'cached' => false,

        'source_mode' => $sourceMode,

        'results' => $results,

        'total' => count($results)
    ]
);