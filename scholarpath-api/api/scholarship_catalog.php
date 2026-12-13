<?php

require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/database.php';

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

session_write_close();

function getParameter($name)
{
    $value = $_GET[$name] ?? '';

    if (!is_string($value) || strlen($value) > 200) {
        respond(false, 'Invalid search parameter.', [], 400);
    }

    return trim(strip_tags($value));
}

function decodeList($value)
{
    if ($value === null || $value === '') {
        return null;
    }

    $decoded = json_decode($value, true);

    return is_array($decoded)
        ? array_values($decoded)
        : null;
}

function containsValue($values, $target)
{
    if (!is_array($values)) {
        return false;
    }

    foreach ($values as $value) {
        if (
            is_string($value) &&
            strcasecmp(trim($value), trim($target)) === 0
        ) {
            return true;
        }
    }

    return false;
}

function normalizeCountry($country)
{
    $country = strtolower(trim($country));

    $aliases = [
        'usa' => 'united states',
        'us' => 'united states',
        'uk' => 'united kingdom',
        'korea' => 'south korea',
        'republic of korea' => 'south korea',
        'turkiye' => 'turkey',
        'türkiye' => 'turkey'
    ];

    return $aliases[$country] ?? $country;
}

function matchesCountry($destination, $country)
{
    $country = normalizeCountry($country);
    $destination = normalizeCountry($destination);

    if ($country === '' || $country === 'all countries') {
        return true;
    }

    if ($country === 'europe') {

        $europeanCountries = [
            'germany',
            'sweden',
            'united kingdom',
            'france',
            'netherlands',
            'italy',
            'spain',
            'finland',
            'norway',
            'denmark',
            'switzerland',
            'belgium',
            'austria',
            'hungary',
            'romania',
            'poland',
            'portugal',
            'ireland',
            'greece',
            'czech republic',
            'czechia',
            'iceland',
            'estonia',
            'latvia',
            'lithuania',
            'slovakia',
            'slovenia',
            'croatia',
            'bulgaria',
            'luxembourg',
            'malta',
            'cyprus',
            'europe'
        ];

        return in_array(
            $destination,
            $europeanCountries,
            true
        );
    }

    return $destination === $country;
}

function matchesFunding($actualFunding, $preference)
{
    if (
        $preference === '' ||
        $preference === 'All Funding Types'
    ) {
        return true;
    }

    if ($preference === 'Fully Funded') {
        return $actualFunding === 'Fully Funded';
    }

    if ($preference === 'Partially Funded') {
        return $actualFunding === 'Partially Funded';
    }

    if ($preference === 'Tuition Only') {
        return $actualFunding === 'Tuition Only';
    }

    return false;
}

function assessAcademicField($fields, $selectedField)
{
    if (
        $selectedField === '' ||
        $selectedField === 'All Fields'
    ) {
        return 'Not specified';
    }

    if ($fields === null || count($fields) === 0) {
        return 'Requires verification';
    }

    if (
        containsValue($fields, 'All Fields') ||
        containsValue($fields, 'All Disciplines')
    ) {
        return 'Broad academic eligibility';
    }

    if (containsValue($fields, $selectedField)) {
        return 'Matching evidence';
    }

    return 'Mismatch';
}

function assessNationality($nationalities, $nationality)
{
    if ($nationality === '') {
        return 'Not assessed';
    }

    if (
        $nationalities === null ||
        count($nationalities) === 0
    ) {
        return 'Requires verification';
    }

    if (
        containsValue($nationalities, 'All Nationalities') ||
        containsValue($nationalities, $nationality)
    ) {
        return 'Matching evidence';
    }

    return 'Mismatch';
}

function assessApplicationStatus($openDate, $deadline)
{
    $today = gmdate('Y-m-d');

    if ($deadline !== null && $deadline < $today) {
        return 'Closed';
    }

    if ($openDate !== null && $openDate > $today) {
        return 'Upcoming';
    }

    if (
        $openDate !== null &&
        $deadline !== null &&
        $openDate <= $today &&
        $deadline >= $today
    ) {
        return 'Within listed application period';
    }

    return 'Requires verification';
}

function getVerificationStatus($status, $lastVerifiedDate)
{
    if ($status !== 'Verified') {
        return $status;
    }

    if ($lastVerifiedDate === null) {
        return 'Needs Review';
    }

    $verifiedTime = strtotime($lastVerifiedDate);

    if ($verifiedTime === false) {
        return 'Needs Review';
    }

    $daysSinceVerification =
        (time() - $verifiedTime) / 86400;

    if (
        $daysSinceVerification > 90 ||
        $daysSinceVerification < -1
    ) {
        return 'Needs Review';
    }

    return 'Verified';
}

function matchesKeyword($row, $keyword)
{
    if ($keyword === '') {
        return true;
    }

    $searchableText = implode(' ', [
        $row['scholarship_name'] ?? '',
        $row['provider'] ?? '',
        $row['country'] ?? '',
        $row['description'] ?? '',
        $row['eligibility_requirements'] ?? '',
        $row['academic_fields'] ?? '',
        $row['scholarship_code'] ?? ''
    ]);

    $tokens = preg_split(
        '/\s+/u',
        trim($keyword),
        -1,
        PREG_SPLIT_NO_EMPTY
    );

    if (!is_array($tokens)) {
        return false;
    }

    foreach ($tokens as $token) {
        if (stripos($searchableText, $token) === false) {
            return false;
        }
    }

    return true;
}

$country = getParameter('country');
$degree = getParameter('degree');
$field = getParameter('field');
$funding = getParameter('funding');
$search = getParameter('search');
$nationality = getParameter('nationality');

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
    respond(false, 'Invalid study level.', [], 400);
}

if (!in_array($funding, $allowedFunding, true)) {
    respond(false, 'Invalid funding preference.', [], 400);
}

try {

    $statement = $pdo->prepare(
        "SELECT
            id,
            scholarship_code,
            scholarship_name,
            provider,
            country,
            study_levels,
            academic_fields,
            eligible_nationalities,
            funding_type,
            tuition_coverage,
            living_allowance,
            other_benefits,
            description,
            eligibility_requirements,
            required_documents,
            application_open_date,
            application_deadline,
            application_cycle,
            official_url,
            additional_source_url,
            last_verified_date,
            verification_status,
            created_at,
            updated_at
        FROM scholarship_catalog
        WHERE is_active = 1
        ORDER BY scholarship_name ASC"
    );

    $statement->execute();

    $rows = $statement->fetchAll(PDO::FETCH_ASSOC);

    $results = [];

    foreach ($rows as $row) {

        if (!matchesCountry(
            $row['country'],
            $country
        )) {
            continue;
        }

        $studyLevels = decodeList(
            $row['study_levels']
        );

        $academicFields = decodeList(
            $row['academic_fields']
        );

        $nationalities = decodeList(
            $row['eligible_nationalities']
        );

        $requiredDocuments = decodeList(
            $row['required_documents']
        );

        if (
            $degree !== '' &&
            $degree !== 'All Degrees' &&
            !containsValue($studyLevels, $degree)
        ) {
            continue;
        }

        if (!matchesFunding(
            $row['funding_type'],
            $funding
        )) {
            continue;
        }

        $fieldMatch = assessAcademicField(
            $academicFields,
            $field
        );

        if ($fieldMatch === 'Mismatch') {
            continue;
        }

        $nationalityMatch = assessNationality(
            $nationalities,
            $nationality
        );

        if ($nationalityMatch === 'Mismatch') {
            continue;
        }

        if (!matchesKeyword($row, $search)) {
            continue;
        }

        $verificationStatus = getVerificationStatus(
            $row['verification_status'],
            $row['last_verified_date']
        );

        $applicationStatus = assessApplicationStatus(
            $row['application_open_date'],
            $row['application_deadline']
        );

        $officialUrl = $row['official_url'];

        if (
            !filter_var(
                $officialUrl,
                FILTER_VALIDATE_URL
            ) ||
            strtolower(
                parse_url(
                    $officialUrl,
                    PHP_URL_SCHEME
                ) ?? ''
            ) !== 'https'
        ) {
            continue;
        }

        $host = strtolower(
            parse_url(
                $officialUrl,
                PHP_URL_HOST
            ) ?? ''
        );

        $host = preg_replace(
            '/^www[0-9]*\./i',
            '',
            $host
        );

        $rankingScore = 0;

        if ($verificationStatus === 'Verified') {
            $rankingScore += 30;
        }

        if ($fieldMatch === 'Matching evidence') {
            $rankingScore += 20;
        }

        if ($fieldMatch === 'Broad academic eligibility') {
            $rankingScore += 15;
        }

        if ($nationalityMatch === 'Matching evidence') {
            $rankingScore += 15;
        }

        if (
            $applicationStatus ===
            'Within listed application period'
        ) {
            $rankingScore += 20;
        }

        if ($applicationStatus === 'Upcoming') {
            $rankingScore += 10;
        }

        if ($applicationStatus === 'Closed') {
            $rankingScore -= 30;
        }

        $results[] = [

            'id' => 'scholarship-' . substr(
                hash(
                    'sha256',
                    'catalog:' . $row['scholarship_code']
                ),
                0,
                20
            ),

            'catalog_id' => (int) $row['id'],

            'scholarship_code' =>
                $row['scholarship_code'],

            'title' =>
                $row['scholarship_name'],

            'provider' =>
                $row['provider'],

            'country' =>
                $row['country'],

            'description' =>
                $row['description'],

            'study_levels' =>
                $studyLevels,

            'academic_fields' =>
                $academicFields,

            'eligible_nationalities' =>
                $nationalities,

            'funding_type' =>
                $row['funding_type'],

            'funding_evidence_category' =>
                $row['funding_type'],

            'tuition_coverage' =>
                $row['tuition_coverage'],

            'living_allowance' =>
                $row['living_allowance'],

            'other_benefits' =>
                $row['other_benefits'],

            'eligibility_requirements' =>
                $row['eligibility_requirements'],

            'required_documents' =>
                $requiredDocuments,

            'application_open_date' =>
                $row['application_open_date'],

            'application_deadline' =>
                $row['application_deadline'],

            'application_cycle' =>
                $row['application_cycle'],

            'application_status' =>
                $applicationStatus,

            'field_match' =>
                $fieldMatch,

            'nationality_match' =>
                $nationalityMatch,

            'url' =>
                $officialUrl,

            'additional_source_url' =>
                $row['additional_source_url'],

            'source' =>
                $host,

            'recognized_source' =>
                $verificationStatus === 'Verified',

            'source_type' =>
                'Curated scholarship catalog',

            'discovery_type' =>
                'catalog',

            'last_verified_date' =>
                $row['last_verified_date'],

            'verification_status' =>
                $verificationStatus,

            'retrieved_at' =>
                gmdate('c'),

            '_ranking_score' =>
                $rankingScore
        ];
    }

    usort($results, function ($a, $b) {

        $comparison =
            $b['_ranking_score'] <=>
            $a['_ranking_score'];

        if ($comparison !== 0) {
            return $comparison;
        }

        return strcasecmp(
            $a['title'],
            $b['title']
        );
    });

    foreach ($results as &$result) {
        unset($result['_ranking_score']);
    }

    unset($result);

    respond(
        true,
        'Scholarship catalog retrieved successfully.',
        [
            'source_mode' => 'catalog',
            'results' => $results,
            'total' => count($results)
        ]
    );

} catch (Throwable $error) {

    error_log(
        'Scholarship catalog error: ' .
        $error->getMessage()
    );

    respond(
        false,
        'Unable to retrieve the scholarship catalog.',
        [],
        500
    );
}