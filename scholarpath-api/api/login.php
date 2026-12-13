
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

// Get input
$email = strtolower(trim($data['email'] ?? ''));
$password = $data['password'] ?? '';

// Validate input
if ($email === '' || !is_string($password) || $password === '') {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'Email and password are required.'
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

try {
    // Find the user by email
    $findUser = $pdo->prepare(
        'SELECT id, full_name, email, password_hash
         FROM users
         WHERE email = :email'
    );

    $findUser->execute(['email' => $email]);

    $user = $findUser->fetch();

    // Check whether the account exists and password matches
    if (!$user || !password_verify($password, $user['password_hash'])) {
        http_response_code(401);

        echo json_encode([
            'success' => false,
            'message' => 'Invalid email or password.'
        ]);

        exit;
    }

    // Configure the session cookie
    ini_set('session.use_strict_mode', '1');

    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
        'httponly' => true,
        'samesite' => 'Lax'
    ]);

    // Start a secure login session
    session_start();
    session_regenerate_id(true);

    $_SESSION['user_id'] = $user['id'];

    // Send successful login response
    echo json_encode([
        'success' => true,
        'message' => 'Login successful!',
        'user' => [
            'id' => $user['id'],
            'full_name' => $user['full_name'],
            'email' => $user['email']
        ]
    ]);

} catch (PDOException $e) {
    error_log('Login error: ' . $e->getMessage());

    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Something went wrong. Please try again.'
    ]);
}
