<?php

require_once __DIR__ . '/../config/cors.php';

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../config/database.php';

session_start();

function respond($success, $message, $data = [], $status = 200)
{
    http_response_code($status);

    echo json_encode(array_merge([
        'success' => $success,
        'message' => $message
    ], $data));

    exit;
}

if (!isset($_SESSION['user_id'])) {
    respond(false, 'You are not logged in.', [], 401);
}

$userId = (int) $_SESSION['user_id'];

$method = $_SERVER['REQUEST_METHOD'];

$allowedStatuses = [
    'Interested',
    'Preparing',
    'Applied',
    'Accepted',
    'Rejected'
];

$allowedUniversities = [
    'toronto',
    'ubc',
    'mcgill',
    'tum',
    'heidelberg',
    'rwth',
    'tokyo',
    'kyoto',
    'osaka',
    'melbourne',
    'sydney',
    'harvard',
    'stanford',
    'mit',
    'oxford',
    'cambridge',
    'imperial',
    'lund',
    'uppsala',
    'amsterdam'
];

if (!in_array($method, ['GET', 'POST', 'PUT', 'DELETE'], true)) {
    respond(false, 'Method not allowed.', [], 405);
}

if ($method !== 'GET') {

    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';

    if (!in_array($origin, $allowedOrigins, true)) {
        respond(false, 'Request origin not allowed.', [], 403);
    }

    $contentType = $_SERVER['CONTENT_TYPE'] ?? '';

    if (stripos($contentType, 'application/json') !== 0) {
        respond(false, 'JSON content required.', [], 415);
    }
}

try {

    if ($method === 'GET') {

        $stmt = $pdo->prepare("
            SELECT
                id,
                university_id,
                application_status,
                notes,
                created_at,
                updated_at
            FROM university_applications
            WHERE user_id = :user_id
            ORDER BY created_at DESC, id DESC
        ");

        $stmt->execute([
            'user_id' => $userId
        ]);

        $applications = $stmt->fetchAll(PDO::FETCH_ASSOC);

        respond(
            true,
            'Applications retrieved successfully.',
            ['applications' => $applications]
        );
    }

    $raw = file_get_contents('php://input');

    if (strlen($raw) > 65536) {
        respond(false, 'Request is too large.', [], 413);
    }

    $data = json_decode($raw, true);

    if (!is_array($data)) {
        respond(false, 'Invalid JSON data.', [], 400);
    }

    $universityId = $data['university_id'] ?? '';

    if (
        !is_string($universityId) ||
        !in_array($universityId, $allowedUniversities, true)
    ) {
        respond(false, 'Invalid university ID.', [], 400);
    }

    if ($method === 'POST') {

        $stmt = $pdo->prepare("
            INSERT INTO university_applications (
                user_id,
                university_id,
                application_status
            )
            VALUES (
                :user_id,
                :university_id,
                'Interested'
            )
            ON DUPLICATE KEY UPDATE
                university_id = VALUES(university_id)
        ");

        $stmt->execute([
            'user_id' => $userId,
            'university_id' => $universityId
        ]);

        respond(true, 'University saved successfully.');
    }

    if ($method === 'PUT') {

        $fields = [];

        $params = [
            'user_id' => $userId,
            'university_id' => $universityId
        ];

        if (array_key_exists('application_status', $data)) {

            $status = $data['application_status'];

            if (
                !is_string($status) ||
                !in_array($status, $allowedStatuses, true)
            ) {
                respond(false, 'Invalid application status.', [], 400);
            }

            $fields[] = 'application_status = :application_status';

            $params['application_status'] = $status;
        }

        if (array_key_exists('notes', $data)) {

            $notes = $data['notes'];

            if (!is_string($notes) || strlen($notes) > 50000) {
                respond(false, 'Invalid application notes.', [], 400);
            }

            $fields[] = 'notes = :notes';

            $params['notes'] = $notes;
        }

        if (empty($fields)) {
            respond(false, 'No updates provided.', [], 400);
        }

        $sql = "
            UPDATE university_applications
            SET " . implode(', ', $fields) . "
            WHERE user_id = :user_id
            AND university_id = :university_id
        ";

        $stmt = $pdo->prepare($sql);

        $stmt->execute($params);

        $check = $pdo->prepare("
            SELECT id
            FROM university_applications
            WHERE user_id = :user_id
            AND university_id = :university_id
        ");

        $check->execute([
            'user_id' => $userId,
            'university_id' => $universityId
        ]);

        if (!$check->fetch(PDO::FETCH_ASSOC)) {
            respond(false, 'Application not found.', [], 404);
        }

        respond(true, 'Application updated successfully.');
    }

    if ($method === 'DELETE') {

        $stmt = $pdo->prepare("
            DELETE FROM university_applications
            WHERE user_id = :user_id
            AND university_id = :university_id
        ");

        $stmt->execute([
            'user_id' => $userId,
            'university_id' => $universityId
        ]);

        if ($stmt->rowCount() === 0) {
            respond(false, 'Application not found.', [], 404);
        }

        respond(true, 'University removed successfully.');
    }

} catch (Throwable $error) {

    error_log('Applications API error: ' . $error->getMessage());

    respond(
        false,
        'Something went wrong. Please try again.',
        [],
        500
    );
}