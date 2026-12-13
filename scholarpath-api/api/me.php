
<?php
require_once __DIR__ . '/../config/cors.php';

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../config/database.php';

// Start the existing session
session_start();

// Check whether a student is logged in
if (!isset($_SESSION['user_id'])) {
    http_response_code(401);

    echo json_encode([
        'success' => false,
        'message' => 'You are not logged in.'
    ]);

    exit;
}

try {
    // Retrieve the logged-in student's information
    $findUser = $pdo->prepare(
        'SELECT id, full_name, email
         FROM users
         WHERE id = :id'
    );

    $findUser->execute([
        'id' => $_SESSION['user_id']
    ]);

    $user = $findUser->fetch();

    if (!$user) {
        $_SESSION = [];
        session_destroy();

        http_response_code(401);

        echo json_encode([
            'success' => false,
            'message' => 'User account not found.'
        ]);

        exit;
    }

    // Return student information
    echo json_encode([
        'success' => true,
        'message' => 'User is logged in.',
        'user' => $user
    ]);

} catch (PDOException $e) {
    error_log('User lookup error: ' . $e->getMessage());

    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Something went wrong. Please try again.'
    ]);
}
