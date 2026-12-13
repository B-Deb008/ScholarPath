
<?php
require_once __DIR__ . '/../config/cors.php';

require_once __DIR__ . '/../config/database.php';

header('Content-Type: application/json');

echo json_encode([
    'success' => true,
    'message' => 'ScholarPath database connected successfully!'
]);

