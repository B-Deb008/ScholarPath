<?php

require_once __DIR__ . '/../config/cors.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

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

if ($method !== 'GET') {
    respond(
        false,
        'Roadmap milestones are updated automatically.',
        [],
        405
    );
}

$defaultTasks = [
    [
        'task_key' => 'explore_research_fields',
        'title' => 'Identify Research Interests',
        'category' => 'research',
        'requirement' => 'Add research interests to your academic profile.'
    ],
    [
        'task_key' => 'save_research_papers',
        'title' => 'Build Research Library',
        'category' => 'research',
        'requirement' => 'Save at least one research paper to your library.'
    ],
    [
        'task_key' => 'review_research_papers',
        'title' => 'Review Research Papers',
        'category' => 'research',
        'requirement' => 'Mark at least one saved paper as Completed.'
    ],
    [
        'task_key' => 'develop_research_skills',
        'title' => 'Organize Research Collection',
        'category' => 'research',
        'requirement' => 'Assign at least one saved paper to a collection.'
    ],
    [
        'task_key' => 'define_research_direction',
        'title' => 'Record Research Insights',
        'category' => 'research',
        'requirement' => 'Add personal notes to a saved research paper.'
    ],
    [
        'task_key' => 'choose_destinations',
        'title' => 'Choose Study Destinations',
        'category' => 'study_abroad',
        'requirement' => 'Select at least one preferred country in your profile.'
    ],
    [
        'task_key' => 'shortlist_universities',
        'title' => 'Shortlist Universities',
        'category' => 'study_abroad',
        'requirement' => 'Save at least one university to My Applications.'
    ],
    [
        'task_key' => 'shortlist_scholarships',
        'title' => 'Discover Scholarships',
        'category' => 'study_abroad',
        'requirement' => 'Save at least one scholarship.'
    ],
    [
        'task_key' => 'prepare_documents',
        'title' => 'Begin Application Preparation',
        'category' => 'study_abroad',
        'requirement' => 'Update a university or scholarship application to Preparing or a later stage.'
    ],
    [
        'task_key' => 'plan_funding',
        'title' => 'Record Application Plans',
        'category' => 'study_abroad',
        'requirement' => 'Add notes to a saved university or scholarship application.'
    ]
];

function initializeTasks($pdo, $userId, $defaultTasks)
{
    $stmt = $pdo->prepare("
        INSERT INTO roadmap_tasks (
            user_id,
            task_key,
            title,
            category
        )
        VALUES (
            :user_id,
            :task_key,
            :title,
            :category
        )
        ON DUPLICATE KEY UPDATE
            title = VALUES(title),
            category = VALUES(category)
    ");

    foreach ($defaultTasks as $task) {

        $stmt->execute([
            'user_id' => $userId,
            'task_key' => $task['task_key'],
            'title' => $task['title'],
            'category' => $task['category']
        ]);
    }
}

function hasMeaningfulValue($value)
{
    if ($value === null) {
        return false;
    }

    if (is_array($value)) {

        foreach ($value as $item) {

            if (hasMeaningfulValue($item)) {
                return true;
            }
        }

        return false;
    }

    if (!is_string($value)) {
        return false;
    }

    $value = trim($value);

    if ($value === '') {
        return false;
    }

    $decoded = json_decode($value, true);

    if (json_last_error() === JSON_ERROR_NONE) {

        if (is_array($decoded)) {
            return hasMeaningfulValue($decoded);
        }

        if (is_string($decoded)) {
            return trim($decoded) !== '';
        }

        return false;
    }

    return true;
}

function getActivityCount($pdo, $sql, $userId)
{
    $stmt = $pdo->prepare($sql);

    $stmt->execute([
        'user_id' => $userId
    ]);

    return (int) $stmt->fetchColumn();
}

function synchronizeTasks($pdo, $userId)
{
    $stmt = $pdo->prepare("
        SELECT
            research_interests,
            preferred_countries
        FROM student_profiles
        WHERE user_id = :user_id
        LIMIT 1
    ");

    $stmt->execute([
        'user_id' => $userId
    ]);

    $profile = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$profile) {
        $profile = [];
    }

    $hasResearchInterests = hasMeaningfulValue(
        $profile['research_interests'] ?? null
    );

    $countries = json_decode(
        $profile['preferred_countries'] ?? '[]',
        true
    );

    $hasDestinations =
        is_array($countries) &&
        hasMeaningfulValue($countries);

    $stmt = $pdo->prepare("
        SELECT
            COUNT(*) AS total_papers,

            COALESCE(SUM(
                CASE
                    WHEN reading_status = 'Completed'
                    THEN 1 ELSE 0
                END
            ), 0) AS completed_papers,

            COALESCE(SUM(
                CASE
                    WHEN collection_name IS NOT NULL
                    AND TRIM(collection_name) <> ''
                    THEN 1 ELSE 0
                END
            ), 0) AS organized_papers,

            COALESCE(SUM(
                CASE
                    WHEN notes IS NOT NULL
                    AND TRIM(notes) <> ''
                    THEN 1 ELSE 0
                END
            ), 0) AS papers_with_notes

        FROM saved_papers
        WHERE user_id = :user_id
    ");

    $stmt->execute([
        'user_id' => $userId
    ]);

    $paperStats = $stmt->fetch(PDO::FETCH_ASSOC);

    $savedUniversities = getActivityCount(
        $pdo,
        "SELECT COUNT(*)
         FROM university_applications
         WHERE user_id = :user_id",
        $userId
    );

    $savedScholarships = getActivityCount(
        $pdo,
        "SELECT COUNT(*)
         FROM saved_scholarships
         WHERE user_id = :user_id",
        $userId
    );

    $universityPreparation = getActivityCount(
        $pdo,
        "SELECT COUNT(*)
         FROM university_applications
         WHERE user_id = :user_id
         AND application_status IN (
             'Preparing',
             'Applied',
             'Accepted',
             'Rejected'
         )",
        $userId
    );

    $scholarshipPreparation = getActivityCount(
        $pdo,
        "SELECT COUNT(*)
         FROM saved_scholarships
         WHERE user_id = :user_id
         AND application_status IN (
             'Preparing',
             'Applied',
             'Accepted',
             'Rejected'
         )",
        $userId
    );

    $universityNotes = getActivityCount(
        $pdo,
        "SELECT COUNT(*)
         FROM university_applications
         WHERE user_id = :user_id
         AND notes IS NOT NULL
         AND TRIM(notes) <> ''",
        $userId
    );

    $scholarshipNotes = getActivityCount(
        $pdo,
        "SELECT COUNT(*)
         FROM saved_scholarships
         WHERE user_id = :user_id
         AND notes IS NOT NULL
         AND TRIM(notes) <> ''",
        $userId
    );

    $statuses = [

        'explore_research_fields' =>
            $hasResearchInterests,

        'save_research_papers' =>
            (int) $paperStats['total_papers'] > 0,

        'review_research_papers' =>
            (int) $paperStats['completed_papers'] > 0,

        'develop_research_skills' =>
            (int) $paperStats['organized_papers'] > 0,

        'define_research_direction' =>
            (int) $paperStats['papers_with_notes'] > 0,

        'choose_destinations' =>
            $hasDestinations,

        'shortlist_universities' =>
            $savedUniversities > 0,

        'shortlist_scholarships' =>
            $savedScholarships > 0,

        'prepare_documents' =>
            ($universityPreparation +
             $scholarshipPreparation) > 0,

        'plan_funding' =>
            ($universityNotes +
             $scholarshipNotes) > 0
    ];

    $stmt = $pdo->prepare("
        UPDATE roadmap_tasks
        SET
            completed_at = CASE
                WHEN :date_status = 1
                THEN COALESCE(completed_at, NOW())
                ELSE NULL
            END,
            is_completed = :is_completed
        WHERE user_id = :user_id
        AND task_key = :task_key
    ");

    foreach ($statuses as $taskKey => $completed) {

        $status = $completed ? 1 : 0;

        $stmt->execute([
            'date_status' => $status,
            'is_completed' => $status,
            'user_id' => $userId,
            'task_key' => $taskKey
        ]);
    }
}

function getRoadmapTasks($pdo, $userId, $defaultTasks)
{
    $stmt = $pdo->prepare("
        SELECT
            id,
            task_key,
            title,
            category,
            is_completed,
            completed_at,
            created_at,
            updated_at
        FROM roadmap_tasks
        WHERE user_id = :user_id
    ");

    $stmt->execute([
        'user_id' => $userId
    ]);

    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

    $indexedTasks = [];

    foreach ($rows as $row) {
        $indexedTasks[$row['task_key']] = $row;
    }

    $tasks = [];

    foreach ($defaultTasks as $definition) {

        $key = $definition['task_key'];

        if (!isset($indexedTasks[$key])) {
            continue;
        }

        $task = $indexedTasks[$key];

        $task['id'] = (int) $task['id'];

        $task['is_completed'] =
            (bool) $task['is_completed'];

        $task['completion_type'] = 'automatic';

        $task['can_toggle'] = false;

        $task['completion_requirement'] =
            $definition['requirement'];

        $tasks[] = $task;
    }

    return $tasks;
}

function getProgress($tasks)
{
    $progress = [
        'overall' => [
            'total' => 0,
            'completed' => 0,
            'percentage' => 0
        ],
        'research' => [
            'total' => 0,
            'completed' => 0,
            'percentage' => 0
        ],
        'study_abroad' => [
            'total' => 0,
            'completed' => 0,
            'percentage' => 0
        ]
    ];

    foreach ($tasks as $task) {

        $category = $task['category'];

        $progress['overall']['total']++;

        $progress[$category]['total']++;

        if ($task['is_completed']) {

            $progress['overall']['completed']++;

            $progress[$category]['completed']++;
        }
    }

    foreach ($progress as &$item) {

        if ($item['total'] > 0) {

            $item['percentage'] = (int) round(
                ($item['completed'] / $item['total']) * 100
            );
        }
    }

    unset($item);

    return $progress;
}

try {

    $pdo->beginTransaction();

    initializeTasks(
        $pdo,
        $userId,
        $defaultTasks
    );

    synchronizeTasks(
        $pdo,
        $userId
    );

    $tasks = getRoadmapTasks(
        $pdo,
        $userId,
        $defaultTasks
    );

    $progress = getProgress($tasks);

    $pdo->commit();

    respond(
        true,
        'Roadmap retrieved successfully.',
        [
            'tasks' => $tasks,
            'progress' => $progress
        ]
    );

} catch (Throwable $error) {

    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    error_log(
        'Roadmap API error: ' .
        $error->getMessage()
    );

    respond(
        false,
        'Something went wrong. Please try again.',
        [],
        500
    );
}