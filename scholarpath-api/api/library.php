<?php

require_once __DIR__ . '/../config/cors.php';

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../config/database.php';

session_start();

function respond($success, $message, $data = [], $status = 200) {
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

        $stmt = $pdo->prepare(
            'SELECT id, paper_id, title, paper_data,
                    reading_status, notes, collection_name,
                    created_at, updated_at
             FROM saved_papers
             WHERE user_id = :user_id
             ORDER BY created_at DESC'
        );

        $stmt->execute([
            'user_id' => $userId
        ]);

        $papers = $stmt->fetchAll(PDO::FETCH_ASSOC);

        foreach ($papers as &$paper) {
            $paper['paper_data'] = json_decode(
                $paper['paper_data'],
                true
            );
        }

        unset($paper);

        respond(true, 'Library retrieved successfully.', [
            'papers' => $papers
        ]);
    }

    if (!in_array($method, ['POST', 'PUT', 'DELETE'], true)) {
        respond(false, 'Method not allowed.', [], 405);
    }

    $raw = file_get_contents('php://input');

    if (strlen($raw) > 262144) {
        respond(false, 'Request is too large.', [], 413);
    }

    $data = json_decode($raw, true);

    if (!is_array($data)) {
        respond(false, 'Invalid JSON data.', [], 400);
    }

    $paperId = $data['paper_id'] ?? '';

    if (!is_string($paperId) ||
        trim($paperId) === '' ||
        strlen($paperId) > 191) {
        respond(false, 'Valid paper ID is required.', [], 400);
    }

    $paperId = trim($paperId);

    if ($method === 'POST') {

        $paperData = $data['paper_data'] ?? null;
        $title = $data['title'] ?? '';

        if (!is_array($paperData) ||
            !is_string($title) ||
            trim($title) === '' ||
            strlen($title) > 10000) {
            respond(false, 'Valid paper information is required.', [], 400);
        }

        $title = trim($title);

        $paperData['id'] = $paperId;
        $paperData['title'] = $title;

        $stmt = $pdo->prepare(
            'INSERT INTO saved_papers
                (user_id, paper_id, title, paper_data)
             VALUES
                (:user_id, :paper_id, :title, :paper_data)
             ON DUPLICATE KEY UPDATE
                title = VALUES(title),
                paper_data = VALUES(paper_data)'
        );

        $stmt->execute([
            'user_id' => $userId,
            'paper_id' => $paperId,
            'title' => $title,
            'paper_data' => json_encode(
                $paperData,
                JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR
            )
        ]);

        respond(true, 'Paper saved successfully.');
    }

    if ($method === 'PUT') {

        $fields = [];
        $params = [
            'user_id' => $userId,
            'paper_id' => $paperId
        ];

        if (array_key_exists('reading_status', $data)) {

            $status = $data['reading_status'];

            if (!is_string($status) ||
                trim($status) === '' ||
                strlen($status) > 30) {
                respond(false, 'Invalid reading status.', [], 400);
            }

            $fields[] = 'reading_status = :reading_status';
            $params['reading_status'] = trim($status);
        }

        if (array_key_exists('notes', $data)) {

            $notes = $data['notes'];

            if (!is_string($notes) || strlen($notes) > 50000) {
                respond(false, 'Invalid notes.', [], 400);
            }

            $fields[] = 'notes = :notes';
            $params['notes'] = $notes;
        }

        if (array_key_exists('collection_name', $data)) {

            $collection = $data['collection_name'];

            if ($collection !== null &&
                (!is_string($collection) ||
                 strlen($collection) > 100)) {
                respond(false, 'Invalid collection name.', [], 400);
            }

            $fields[] = 'collection_name = :collection_name';
            $params['collection_name'] = $collection;
        }

        if (empty($fields)) {
            respond(false, 'No information to update.', [], 400);
        }

        $stmt = $pdo->prepare(
            'UPDATE saved_papers
             SET ' . implode(', ', $fields) . '
             WHERE user_id = :user_id
             AND paper_id = :paper_id'
        );

        $stmt->execute($params);

        $check = $pdo->prepare(
            'SELECT id FROM saved_papers
             WHERE user_id = :user_id
             AND paper_id = :paper_id'
        );

        $check->execute([
            'user_id' => $userId,
            'paper_id' => $paperId
        ]);

        if (!$check->fetch()) {
            respond(false, 'Saved paper not found.', [], 404);
        }

        respond(true, 'Paper details updated successfully.');
    }

    if ($method === 'DELETE') {

        $stmt = $pdo->prepare(
            'DELETE FROM saved_papers
             WHERE user_id = :user_id
             AND paper_id = :paper_id'
        );

        $stmt->execute([
            'user_id' => $userId,
            'paper_id' => $paperId
        ]);

        if ($stmt->rowCount() === 0) {
            respond(false, 'Saved paper not found.', [], 404);
        }

        respond(true, 'Paper removed from library.');
    }

} catch (Throwable $e) {

    error_log('Library API error: ' . $e->getMessage());

    respond(
        false,
        'Something went wrong. Please try again.',
        [],
        500
    );
}