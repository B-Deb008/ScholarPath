
<?php

require_once __DIR__ . '/../config/cors.php';

header('Content-Type: application/json; charset=utf-8');

function sendJson($data, $status = 200)
{
    http_response_code($status);

    echo json_encode(
        $data,
        JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE
    );

    exit;
}

$keyPath = 'D:/xampp/scholarpath-private/openalex.txt';

if (!is_readable($keyPath)) {
    sendJson([
        'message' => 'OpenAlex API key file not found.'
    ], 500);
}

$apiKey = trim(file_get_contents($keyPath));

if ($apiKey === '') {
    sendJson([
        'message' => 'OpenAlex API key is missing.'
    ], 500);
}

function requestOpenAlex($endpoint, $params, $apiKey)
{
    $params['api_key'] = $apiKey;

    $url = 'https://api.openalex.org/'
        . $endpoint
        . '?'
        . http_build_query($params);

    $curl = curl_init($url);

    curl_setopt_array($curl, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 10,
        CURLOPT_TIMEOUT => 30,
        CURLOPT_HTTPHEADER => [
            'Accept: application/json'
        ]
    ]);

    $response = curl_exec($curl);

    $status = curl_getinfo(
        $curl,
        CURLINFO_HTTP_CODE
    );

    curl_close($curl);

    if ($response === false || $status !== 200) {
        sendJson([
            'message' =>
                'Unable to retrieve information from OpenAlex.'
        ], $status === 429 ? 429 : 502);
    }

    $data = json_decode($response, true);

    if (!is_array($data)) {
        sendJson([
            'message' => 'Invalid response from OpenAlex.'
        ], 502);
    }

    return $data;
}

function isValidWebUrl($url)
{
    if (!is_string($url) || $url === '') {
        return false;
    }

    if (!filter_var($url, FILTER_VALIDATE_URL)) {
        return false;
    }

    $scheme = strtolower(
        parse_url($url, PHP_URL_SCHEME) ?? ''
    );

    return in_array(
        $scheme,
        ['http', 'https'],
        true
    );
}

function collectPublicationSources($work)
{
    $locations = [];

    if (!empty($work['best_oa_location'])) {
        $locations[] = $work['best_oa_location'];
    }

    if (!empty($work['primary_location'])) {
        $locations[] = $work['primary_location'];
    }

    foreach ($work['locations'] ?? [] as $location) {
        $locations[] = $location;
    }

    $pdfSources = [];
    $publicationSources = [];

    $seenPdfUrls = [];
    $seenPublicationUrls = [];

    foreach ($locations as $location) {

        if (empty($location['is_oa'])) {
            continue;
        }

        $sourceName =
            $location['source']['display_name']
            ?? 'Academic repository';

        $pdfUrl = $location['pdf_url'] ?? '';

        $landingUrl =
            $location['landing_page_url'] ?? '';

        if (
            isValidWebUrl($pdfUrl) &&
            !isset($seenPdfUrls[$pdfUrl])
        ) {
            $pdfSources[] = [
                'url' => $pdfUrl,
                'source' => $sourceName,
                'availability' => 'unverified'
            ];

            $seenPdfUrls[$pdfUrl] = true;
        }

        if (
            isValidWebUrl($landingUrl) &&
            !isset($seenPublicationUrls[$landingUrl])
        ) {
            $publicationSources[] = [
                'url' => $landingUrl,
                'source' => $sourceName
            ];

            $seenPublicationUrls[$landingUrl] = true;
        }
    }

    $doi = $work['doi'] ?? '';

    $originalPublication = '';

    if (isValidWebUrl($doi)) {
        $originalPublication = $doi;
    } elseif (
        isValidWebUrl(
            $work['primary_location']['landing_page_url']
            ?? ''
        )
    ) {
        $originalPublication =
            $work['primary_location']['landing_page_url'];
    }

    return [
        'pdf_sources' => $pdfSources,
        'publication_sources' => $publicationSources,
        'original_publication' => $originalPublication,
        'has_pdf_sources' => count($pdfSources) > 0,
        'pdf_availability' => count($pdfSources) > 0
            ? 'reported'
            : 'not_reported'
    ];
}

$action = $_GET['action'] ?? 'search';

if ($action === 'resolve') {

    $workId = trim($_GET['id'] ?? '');

    $workId = preg_replace(
        '/^openalex-/i',
        '',
        $workId
    );

    $workId = preg_replace(
        '#^https://openalex\.org/#i',
        '',
        $workId
    );

    $workId = strtoupper($workId);

    if (!preg_match('/^W[0-9]+$/', $workId)) {
        sendJson([
            'message' => 'Invalid OpenAlex publication ID.'
        ], 400);
    }

    $work = requestOpenAlex(
        'works/' . $workId,
        [],
        $apiKey
    );

    $sources = collectPublicationSources($work);

    sendJson([
        'success' => true,
        'id' => $work['id'] ?? $workId,
        'title' => $work['title'] ?? '',
        'doi' => $work['doi'] ?? '',
        'open_access' =>
            $work['open_access']['is_oa'] ?? false,
        'pdf_sources' => $sources['pdf_sources'],
        'publication_sources' =>
            $sources['publication_sources'],
        'original_publication' =>
            $sources['original_publication'],
        'has_pdf_sources' =>
            $sources['has_pdf_sources'],
        'pdf_availability' =>
            $sources['pdf_availability']
    ]);
}

if ($action !== 'search') {
    sendJson([
        'message' => 'Invalid research API action.'
    ], 400);
}

$query = trim(
    $_GET['search'] ?? 'research methodology'
);

$query = substr($query, 0, 200);

if ($query === '') {
    $query = 'research methodology';
}

$data = requestOpenAlex(
    'works',
    [
        'search' => $query,
        'filter' => 'is_oa:true',
        'per_page' => 12
    ],
    $apiKey
);

foreach ($data['results'] ?? [] as $index => $work) {

    $sources = collectPublicationSources($work);

    $data['results'][$index]['scholarpath_sources'] =
        $sources;
}

sendJson($data);
