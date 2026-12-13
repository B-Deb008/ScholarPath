
<?php
require_once __DIR__ . '/../config/cors.php';

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../config/database.php';

session_start();

function sendResponse($status, $data) {
    http_response_code($status);
    echo json_encode($data);
    exit;
}

if (!isset($_SESSION['user_id'])) {
    sendResponse(401, [
        'success' => false,
        'message' => 'You are not logged in.'
    ]);
}

$userId = (int) $_SESSION['user_id'];
$method = $_SERVER['REQUEST_METHOD'];

if ($method !== 'GET' && $method !== 'POST') {
    sendResponse(405, [
        'success' => false,
        'message' => 'Method not allowed.'
    ]);
}

$fields = [
    'educationLevel' => 'education_level',
    'institution' => 'institution',
    'academicField' => 'academic_field',
    'cgpa' => 'cgpa',
    'gradingScale' => 'grading_scale',
    'graduationYear' => 'graduation_year',
    'strengths' => 'strengths',
    'researchInterests' => 'research_interests',
    'targetDegree' => 'target_degree',
    'preferredCountries' => 'preferred_countries',
    'fundingPreference' => 'funding_preference',
    'tuitionBudget' => 'tuition_budget',
    'languageTest' => 'language_test'
];

try {
    $checkUser = $pdo->prepare(
        'SELECT id FROM users WHERE id = :id'
    );
    $checkUser->execute(['id' => $userId]);

    if (!$checkUser->fetch()) {
        sendResponse(401, [
            'success' => false,
            'message' => 'User account not found.'
        ]);
    }

    if ($method === 'GET') {
        $stmt = $pdo->prepare(
            'SELECT * FROM student_profiles WHERE user_id = :user_id'
        );

        $stmt->execute(['user_id' => $userId]);
        $record = $stmt->fetch();

        if (!$record) {
            sendResponse(200, [
                'success' => true,
                'profile' => null,
                'onboardingCompleted' => false
            ]);
        }

        $profile = [];

        foreach ($fields as $frontend => $database) {
            $value = $record[$database];

            if ($frontend === 'strengths' ||
                $frontend === 'preferredCountries') {
                $value = $value
                    ? json_decode($value, true)
                    : [];

                if (!is_array($value)) {
                    $value = [];
                }
            }

            $profile[$frontend] = $value ?? '';
        }

        sendResponse(200, [
            'success' => true,
            'profile' => $profile,
            'onboardingCompleted' =>
                (bool) $record['onboarding_completed']
        ]);
    }

    $data = json_decode(file_get_contents('php://input'), true);

    if (!is_array($data)) {
        sendResponse(400, [
            'success' => false,
            'message' => 'Invalid profile data.'
        ]);
    }

    $values = [];

    foreach ($fields as $frontend => $database) {
        $value = $data[$frontend] ?? null;

        if ($frontend === 'strengths' ||
            $frontend === 'preferredCountries') {
            if ($value === null) {
                $value = [];
            }

            if (!is_array($value) ||
                array_filter($value, 'is_string') !== $value) {
                sendResponse(400, [
                    'success' => false,
                    'message' => 'Invalid selection data.'
                ]);
            }

            $value = json_encode(array_values($value));
        } else {
            if ($value !== null && !is_string($value) &&
                !is_numeric($value)) {
                sendResponse(400, [
                    'success' => false,
                    'message' => 'Invalid field value.'
                ]);
            }

            $value = trim((string) ($value ?? ''));
        }

        $values[$database] = $value;
    }

    $completed = !empty($data['onboardingCompleted']) ? 1 : 0;

    $columns = array_values($fields);
    $columns[] = 'onboarding_completed';

    $placeholders = array_map(
        fn($column) => ':' . $column,
        $columns
    );

    $updates = array_map(
        fn($column) => "$column = VALUES($column)",
        $columns
    );

    $sql = 'INSERT INTO student_profiles
            (user_id, ' . implode(', ', $columns) . ')
            VALUES (:user_id, ' . implode(', ', $placeholders) . ')
            ON DUPLICATE KEY UPDATE ' . implode(', ', $updates);

    $stmt = $pdo->prepare($sql);

    $values['user_id'] = $userId;
    $values['onboarding_completed'] = $completed;

    $stmt->execute($values);

    sendResponse(200, [
        'success' => true,
        'message' => 'Student profile saved successfully.'
    ]);

} catch (PDOException $e) {
    error_log('Profile API error: ' . $e->getMessage());

    sendResponse(500, [
        'success' => false,
        'message' => 'Unable to process your profile.'
    ]);
}
