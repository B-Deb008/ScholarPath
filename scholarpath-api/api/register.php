
<?php
require_once __DIR__ . '/../config/cors.php';

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../config/database.php';

// Only allow POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);

    echo json_encode([
        'success' => false,
        'message' => 'Method not allowed.'
    ]);

    exit;
}

// Read JSON request data
$data = json_decode(file_get_contents('php://input'), true);

if (!is_array($data)) {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'Invalid request data.'
    ]);

    exit;
}

// Get and validate input
$fullName = trim($data['full_name'] ?? '');
$email = strtolower(trim($data['email'] ?? ''));
$password = $data['password'] ?? '';

if ($fullName === '' || $email === '' || $password === '') {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'All fields are required.'
    ]);

    exit;
}

if (strlen($fullName) > 100) {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'Name must not exceed 100 characters.'
    ]);

    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'Please enter a valid email address.'
    ]);

    exit;
}

if (strlen($password) < 8) {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'Password must contain at least 8 characters.'
    ]);

    exit;
}

try {
    // Check whether email already exists
    $checkUser = $pdo->prepare(
        'SELECT id FROM users WHERE email = :email'
    );

    $checkUser->execute(['email' => $email]);

    if ($checkUser->fetch()) {
        http_response_code(409);

        echo json_encode([
            'success' => false,
            'message' => 'An account with this email already exists.'
        ]);

        exit;
    }

    // Hash the password
    $passwordHash = password_hash($password, PASSWORD_DEFAULT);

    // Insert the new user
    $insertUser = $pdo->prepare(
        'INSERT INTO users (full_name, email, password_hash)
         VALUES (:full_name, :email, :password_hash)'
    );

    $insertUser->execute([
        'full_name' => $fullName,
        'email' => $email,
        'password_hash' => $passwordHash
    ]);

    http_response_code(201);

    echo json_encode([
        'success' => true,
        'message' => 'Your ScholarPath account has been created!',
        'user' => [
            'id' => $pdo->lastInsertId(),
            'full_name' => $fullName,
            'email' => $email
        ]
    ]);

} catch (PDOException $e) {
    error_log('Registration error: ' . $e->getMessage());

    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Something went wrong. Please try again.'
    ]);
}
