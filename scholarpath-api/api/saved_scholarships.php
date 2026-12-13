
<?php

require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/database.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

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

$userId = (int) $_SESSION['user_id'];

session_write_close();

$method = $_SERVER['REQUEST_METHOD'];

$allowedMethods = [
    'GET',
    'POST',
    'PUT',
    'DELETE'
];

if (!in_array($method, $allowedMethods, true)) {
    respond(false, 'Method not allowed.', [], 405);
}

$allowedStatuses = [
    'Interested',
    'Preparing',
    'Applied',
    'Accepted',
    'Rejected'
];
function getRequestData()
{
    global $allowedOrigins;

    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';

    if (!in_array($origin, $allowedOrigins, true)) {
        respond(false, 'Invalid request origin.', [], 403);
    }

    $contentType = $_SERVER['CONTENT_TYPE'] ?? '';

    if (stripos($contentType, 'application/json') !== 0) {
        respond(false, 'JSON request required.', [], 415);
    }

    $rawData = file_get_contents('php://input');

    if ($rawData === false) {
        respond(false, 'Unable to read request.', [], 400);
    }

    if (strlen($rawData) > 150000) {
        respond(false, 'Request is too large.', [], 413);
    }

    $data = json_decode($rawData, true);

    if (!is_array($data)) {
        respond(false, 'Invalid request data.', [], 400);
    }

    return $data;
}

function validateScholarshipId($value)
{
    if (!is_string($value)) {
        respond(false, 'Invalid scholarship ID.', [], 400);
    }

    $value = trim($value);

    if (!preg_match('/^scholarship-[a-f0-9]{20}$/', $value)) {
        respond(false, 'Invalid scholarship ID.', [], 400);
    }

    return $value;
}

function cleanText($value)
{
    if (!is_string($value)) {
        return null;
    }

    $value = trim(strip_tags($value));

    return $value !== '' ? $value : null;
}

function isValidHttpsUrl($value)
{
    return is_string($value) &&
        strlen($value) <= 4096 &&
        filter_var($value, FILTER_VALIDATE_URL) !== false &&
        strtolower(
            parse_url($value, PHP_URL_SCHEME) ?? ''
        ) === 'https' &&
        !empty(parse_url($value, PHP_URL_HOST)) &&
        parse_url($value, PHP_URL_USER) === null &&
        parse_url($value, PHP_URL_PASS) === null;
}

function getSourceDomain($url)
{
    $source = strtolower(
        parse_url($url, PHP_URL_HOST) ?? ''
    );

    return preg_replace(
        '/^www[0-9]*\./i',
        '',
        $source
    );
}

function decodeCatalogList($value)
{
    if ($value === null || $value === '') {
        return null;
    }

    $decoded = is_array($value)
        ? $value
        : json_decode($value, true);

    if (!is_array($decoded)) {
        return null;
    }

    $items = [];

    foreach ($decoded as $item) {
        $text = cleanText($item);

        if ($text !== null) {
            $items[] = $text;
        }
    }

    return !empty($items)
        ? array_values(array_unique($items))
        : null;
}

function getCatalogScholarshipId($scholarshipCode)
{
    return 'scholarship-' . substr(
        hash('sha256', 'catalog:' . $scholarshipCode),
        0,
        20
    );
}

function getCatalogApplicationStatus($openDate, $deadline)
{
    $today = gmdate('Y-m-d');

    if (
        !$deadline ||
        !preg_match('/^\d{4}-\d{2}-\d{2}$/', $deadline)
    ) {
        return 'Requires verification';
    }

    if ($today > $deadline) {
        return 'Listed deadline passed';
    }

    if (
        !$openDate ||
        !preg_match('/^\d{4}-\d{2}-\d{2}$/', $openDate)
    ) {
        return 'Opening date unconfirmed';
    }

    if ($today < $openDate) {
        return 'Upcoming application period';
    }

    return 'Within listed application period';
}

function loadCatalogIndex($pdo)
{
    $statement = $pdo->query(
        'SELECT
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
            verification_status
        FROM scholarship_catalog'
    );

    $catalog = [];

    while ($record = $statement->fetch(PDO::FETCH_ASSOC)) {

        $code = $record['scholarship_code'];

        if (!is_string($code) || trim($code) === '') {
            continue;
        }

        $scholarshipId = getCatalogScholarshipId($code);

        $catalog[$scholarshipId] = $record;
    }

    return $catalog;
}

function buildCatalogScholarship($record, $scholarshipId)
{
    $officialUrl = $record['official_url'] ?? '';

    if (!isValidHttpsUrl($officialUrl)) {
        throw new RuntimeException(
            'Invalid official URL in scholarship catalog.'
        );
    }

    $additionalUrl = $record['additional_source_url'] ?? null;

    if (!isValidHttpsUrl($additionalUrl)) {
        $additionalUrl = null;
    }

    $verificationStatus =
        cleanText($record['verification_status'] ?? null)
        ?? 'Needs Review';

    $isVerified =
        strcasecmp($verificationStatus, 'Verified') === 0;

    $openDate =
        cleanText($record['application_open_date'] ?? null);

    $deadline =
        cleanText($record['application_deadline'] ?? null);

    $fundingType =
        cleanText($record['funding_type'] ?? null)
        ?? 'Unknown';

    return [
        'id' => $scholarshipId,

        'catalog_id' => (int) $record['id'],

        'scholarship_code' => $record['scholarship_code'],

        'title' =>
            cleanText($record['scholarship_name'])
            ?? 'Untitled scholarship',

        'provider' =>
            cleanText($record['provider'] ?? null),

        'country' =>
            cleanText($record['country'] ?? null),

        'description' =>
            cleanText($record['description'] ?? null)
            ?? '',

        'study_levels' =>
            decodeCatalogList(
                $record['study_levels'] ?? null
            ),

        'academic_fields' =>
            decodeCatalogList(
                $record['academic_fields'] ?? null
            ),

        'eligible_nationalities' =>
            decodeCatalogList(
                $record['eligible_nationalities'] ?? null
            ),

        'funding_type' => $fundingType,

        'funding_evidence_category' => $fundingType,

        'tuition_coverage' =>
            cleanText($record['tuition_coverage'] ?? null),

        'living_allowance' =>
            cleanText($record['living_allowance'] ?? null),

        'other_benefits' =>
            cleanText($record['other_benefits'] ?? null),

        'eligibility_requirements' =>
            cleanText(
                $record['eligibility_requirements'] ?? null
            ),

        'required_documents' =>
            decodeCatalogList(
                $record['required_documents'] ?? null
            ),

        'application_open_date' => $openDate,

        'application_deadline' => $deadline,

        'application_cycle' =>
            cleanText($record['application_cycle'] ?? null),

        'application_status' =>
            getCatalogApplicationStatus(
                $openDate,
                $deadline
            ),

        'field_match' => 'Not assessed',

        'nationality_match' => 'Not assessed',

        'url' => $officialUrl,

        'additional_source_url' => $additionalUrl,

        'source' => getSourceDomain($officialUrl),

        'recognized_source' => $isVerified,

        'source_type' => 'Curated scholarship catalog',

        'discovery_type' => 'catalog',

        'last_verified_date' =>
            cleanText($record['last_verified_date'] ?? null),

        'verification_status' => $verificationStatus,

        'retrieved_at' => gmdate('c')
    ];
}

function validateLiveScholarship($data, $scholarshipId)
{
    if (!is_array($data)) {
        respond(false, 'Invalid scholarship information.', [], 400);
    }

    if (($data['id'] ?? '') !== $scholarshipId) {
        respond(false, 'Scholarship ID does not match.', [], 400);
    }

    $title = $data['title'] ?? '';
    $url = $data['url'] ?? '';
    $description = $data['description'] ?? '';

    if (
        !is_string($title) ||
        trim($title) === '' ||
        strlen($title) > 2000
    ) {
        respond(false, 'Invalid scholarship title.', [], 400);
    }

    $title = cleanText($title);

    if ($title === null) {
        respond(false, 'Scholarship title is required.', [], 400);
    }

    if (!isValidHttpsUrl($url)) {
        respond(false, 'Invalid scholarship source URL.', [], 400);
    }

    if (
        !is_string($description) ||
        strlen($description) > 100000
    ) {
        respond(false, 'Invalid scholarship description.', [], 400);
    }

    $retrievedAt = $data['retrieved_at'] ?? null;

    if (
        !is_string($retrievedAt) ||
        strlen($retrievedAt) > 100 ||
        strtotime($retrievedAt) === false
    ) {
        $retrievedAt = null;
    }

    return [
        'id' => $scholarshipId,

        'title' => $title,

        'description' =>
            cleanText($description) ?? '',

        'url' => $url,

        'source' => getSourceDomain($url),

        'recognized_source' => false,

        'source_type' => 'Saved live scholarship resource',

        'discovery_type' => 'live',

        'funding_type' => null,

        'funding_evidence_category' => 'Unconfirmed',

        'verification_status' => 'Requires verification',

        'retrieved_at' => $retrievedAt
    ];
}

function prepareSavedRecord($record, $catalogIndex)
{
    $scholarshipId = $record['scholarship_id'];

    $storedData = json_decode(
        $record['scholarship_data'],
        true
    );

    if (!is_array($storedData)) {
        $storedData = [];
    }

    if (isset($catalogIndex[$scholarshipId])) {

        $catalogData = buildCatalogScholarship(
            $catalogIndex[$scholarshipId],
            $scholarshipId
        );

        $record['title'] = $catalogData['title'];

        $record['scholarship_data'] = $catalogData;

    } else {

        $storedData['id'] = $scholarshipId;

        $storedData['title'] = $record['title'];

        $storedData['recognized_source'] = false;

        if (($storedData['discovery_type'] ?? '') === 'catalog') {

            $storedData['verification_status'] =
                'Requires verification';

            $storedData['source_type'] =
                'Saved catalog snapshot';

            $storedData['catalog_available'] = false;

            $storedData['application_status'] =
                'Requires verification';

            $storedData['field_match'] = 'Not assessed';

            $storedData['nationality_match'] = 'Not assessed';

        } else {

            $storedData['discovery_type'] = 'live';

            $storedData['source_type'] =
                'Saved live scholarship resource';

            $storedData['verification_status'] =
                'Requires verification';

            $storedData['funding_type'] = null;

            $storedData['funding_evidence_category'] =
                'Unconfirmed';
        }

        $record['scholarship_data'] = $storedData;
    }

    return $record;
}

function getSavedScholarship(
    $pdo,
    $userId,
    $scholarshipId,
    $catalogIndex
) {
    $statement = $pdo->prepare(
        'SELECT
            id,
            scholarship_id,
            title,
            scholarship_data,
            application_status,
            notes,
            created_at,
            updated_at
        FROM saved_scholarships
        WHERE user_id = ?
        AND scholarship_id = ?
        LIMIT 1'
    );

    $statement->execute([
        $userId,
        $scholarshipId
    ]);

    $record = $statement->fetch(PDO::FETCH_ASSOC);

    if (!$record) {
        return null;
    }

    return prepareSavedRecord(
        $record,
        $catalogIndex
    );
}

try {

    $catalogIndex = $method === 'DELETE'
        ? []
        : loadCatalogIndex($pdo);

    if ($method === 'GET') {

        $statement = $pdo->prepare(
            'SELECT
                id,
                scholarship_id,
                title,
                scholarship_data,
                application_status,
                notes,
                created_at,
                updated_at
            FROM saved_scholarships
            WHERE user_id = ?
            ORDER BY created_at DESC, id DESC'
        );

        $statement->execute([$userId]);

        $records = $statement->fetchAll(
            PDO::FETCH_ASSOC
        );

        $scholarships = [];

        foreach ($records as $record) {

            $scholarships[] = prepareSavedRecord(
                $record,
                $catalogIndex
            );
        }

        respond(
            true,
            'Saved scholarships retrieved successfully.',
            [
                'scholarships' => $scholarships,
                'total' => count($scholarships)
            ]
        );
    }

    $data = getRequestData();

    $scholarshipId = validateScholarshipId(
        $data['scholarship_id'] ?? ''
    );

    if ($method === 'POST') {

        $submittedData = $data['scholarship_data'] ?? null;

        if (!is_array($submittedData)) {
            respond(
                false,
                'Invalid scholarship information.',
                [],
                400
            );
        }

        if (($submittedData['id'] ?? '') !== $scholarshipId) {
            respond(
                false,
                'Scholarship ID does not match.',
                [],
                400
            );
        }

        if (isset($catalogIndex[$scholarshipId])) {

            $scholarshipData = buildCatalogScholarship(
                $catalogIndex[$scholarshipId],
                $scholarshipId
            );

        } else {

            if (
                ($submittedData['discovery_type'] ?? '') === 'catalog' ||
                isset($submittedData['catalog_id']) ||
                isset($submittedData['scholarship_code'])
            ) {
                respond(
                    false,
                    'Scholarship catalog entry not found.',
                    [],
                    404
                );
            }

            $scholarshipData = validateLiveScholarship(
                $submittedData,
                $scholarshipId
            );
        }

        $title = $scholarshipData['title'];

        $encodedData = json_encode(
            $scholarshipData,
            JSON_UNESCAPED_UNICODE |
            JSON_UNESCAPED_SLASHES |
            JSON_INVALID_UTF8_SUBSTITUTE
        );

        if ($encodedData === false) {
            respond(
                false,
                'Unable to process scholarship information.',
                [],
                400
            );
        }

        $statement = $pdo->prepare(
            "INSERT INTO saved_scholarships (
                user_id,
                scholarship_id,
                title,
                scholarship_data,
                application_status
            )
            VALUES (?, ?, ?, ?, 'Interested')
            ON DUPLICATE KEY UPDATE
                title = VALUES(title),
                scholarship_data = VALUES(scholarship_data)"
        );

        $statement->execute([
            $userId,
            $scholarshipId,
            $title,
            $encodedData
        ]);

        $scholarship = getSavedScholarship(
            $pdo,
            $userId,
            $scholarshipId,
            $catalogIndex
        );

        respond(
            true,
            'Scholarship saved successfully.',
            [
                'scholarship' => $scholarship
            ]
        );
    }

    if ($method === 'PUT') {

        $updates = [];
        $values = [];

        if (array_key_exists('status', $data)) {

            $status = $data['status'];

            if (!in_array(
                $status,
                $allowedStatuses,
                true
            )) {
                respond(
                    false,
                    'Invalid application status.',
                    [],
                    400
                );
            }

            $updates[] = 'application_status = ?';

            $values[] = $status;
        }

        if (array_key_exists('notes', $data)) {

            $notes = $data['notes'];

            if (
                !is_string($notes) ||
                strlen($notes) > 50000
            ) {
                respond(
                    false,
                    'Invalid scholarship notes.',
                    [],
                    400
                );
            }

            $updates[] = 'notes = ?';

            $values[] = trim($notes);
        }

        if (empty($updates)) {
            respond(
                false,
                'No valid updates provided.',
                [],
                400
            );
        }

        $existingScholarship = getSavedScholarship(
            $pdo,
            $userId,
            $scholarshipId,
            $catalogIndex
        );

        if (!$existingScholarship) {
            respond(
                false,
                'Saved scholarship not found.',
                [],
                404
            );
        }

        if (isset($catalogIndex[$scholarshipId])) {

            $catalogData = buildCatalogScholarship(
                $catalogIndex[$scholarshipId],
                $scholarshipId
            );

            $encodedData = json_encode(
                $catalogData,
                JSON_UNESCAPED_UNICODE |
                JSON_UNESCAPED_SLASHES |
                JSON_INVALID_UTF8_SUBSTITUTE
            );

            if ($encodedData === false) {
                respond(
                    false,
                    'Unable to process catalog information.',
                    [],
                    500
                );
            }

            $updates[] = 'title = ?';

            $values[] = $catalogData['title'];

            $updates[] = 'scholarship_data = ?';

            $values[] = $encodedData;
        }

        $values[] = $userId;

        $values[] = $scholarshipId;

        $sql =
            'UPDATE saved_scholarships SET ' .
            implode(', ', $updates) .
            ' WHERE user_id = ?
              AND scholarship_id = ?';

        $statement = $pdo->prepare($sql);

        $statement->execute($values);

        $scholarship = getSavedScholarship(
            $pdo,
            $userId,
            $scholarshipId,
            $catalogIndex
        );

        respond(
            true,
            'Scholarship updated successfully.',
            [
                'scholarship' => $scholarship
            ]
        );
    }

    if ($method === 'DELETE') {

        $statement = $pdo->prepare(
            'DELETE FROM saved_scholarships
            WHERE user_id = ?
            AND scholarship_id = ?'
        );

        $statement->execute([
            $userId,
            $scholarshipId
        ]);

        if ($statement->rowCount() === 0) {
            respond(
                false,
                'Saved scholarship not found.',
                [],
                404
            );
        }

        respond(
            true,
            'Scholarship removed successfully.',
            [
                'scholarship_id' => $scholarshipId
            ]
        );
    }

} catch (Throwable $error) {

    error_log(
        'Saved scholarships API error: ' .
        $error->getMessage()
    );

    respond(
        false,
        'Unable to process scholarship request.',
        [],
        500
    );
}
