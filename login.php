<?php
// Start session
session_start();

// Enable error reporting for development (disable in production)
error_reporting(E_ALL);
ini_set('display_errors', 1);

// Set content type for JSON response
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

// Database configuration
$servername = "localhost";
$username = "root";
$password = "";
$dbname = "tedx_cusat";

// Response array
$response = array();

try {
    // Create connection with error handling
    $conn = new mysqli($servername, $username, $password, $dbname);
    
    // Check connection
    if ($conn->connect_error) {
        throw new Exception("Database connection failed: " . $conn->connect_error);
    }
    
    // Set charset to UTF-8
    $conn->set_charset("utf8");
    
    // Only process POST requests
    if ($_SERVER["REQUEST_METHOD"] !== "POST") {
        throw new Exception("Only POST method allowed");
    }
    
    // Get JSON input
    $input = json_decode(file_get_contents('php://input'), true);
    
    // If no JSON input, try form data
    if ($input === null) {
        $input = $_POST;
    }
    
    // Validate required fields
    if (empty($input['email']) || empty($input['password'])) {
        throw new Exception("Email and password are required");
    }
    
    // Sanitize input data
    $email = trim(strtolower($input['email']));
    $password = $input['password'];
    $remember = isset($input['remember']) ? (bool)$input['remember'] : false;
    
    // Validate email format
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        throw new Exception("Invalid email format");
    }
    
    // Check for demo credentials first
    if ($email === 'demo@tedxcusat.com' && $password === 'demo123') {
        // Handle demo login
        $_SESSION['user_id'] = 'demo';
        $_SESSION['user_name'] = 'Demo User';
        $_SESSION['user_email'] = $email;
        $_SESSION['user_role'] = 'user';
        $_SESSION['login_time'] = time();
        
        $response = array(
            'success' => true,
            'message' => 'Demo login successful!',
            'user' => array(
                'id' => 'demo',
                'name' => 'Demo User',
                'email' => $email,
                'role' => 'user'
            ),
            'token' => 'demo_token_' . time(),
            'redirect' => 'index.html'
        );
        
        error_log("Demo login successful for: $email");
        
    } else {
        // Regular database login
        $stmt = $conn->prepare("SELECT id, name, email, password, role, email_verified FROM users WHERE email = ?");
        $stmt->bind_param("s", $email);
        $stmt->execute();
        $result = $stmt->get_result();
        
        if ($result->num_rows === 0) {
            throw new Exception("Invalid email or password");
        }
        
        $user = $result->fetch_assoc();
        $stmt->close();
        
        // Verify password
        if (!password_verify($password, $user['password'])) {
            throw new Exception("Invalid email or password");
        }
        
        // Check if email is verified (optional)
        if (!$user['email_verified']) {
            throw new Exception("Please verify your email before logging in");
        }
        
        // Create session
        $_SESSION['user_id'] = $user['id'];
        $_SESSION['user_name'] = $user['name'];
        $_SESSION['user_email'] = $user['email'];
        $_SESSION['user_role'] = $user['role'];
        $_SESSION['login_time'] = time();
        
        // Generate a simple token (in production, use JWT or similar)
        $token = base64_encode($user['id'] . ':' . time() . ':' . hash('sha256', $user['email'] . time()));
        
        // Store session in database (optional, for better session management)
        $session_stmt = $conn->prepare("INSERT INTO sessions (id, user_id, data, expires_at) VALUES (?, ?, ?, DATE_ADD(NOW(), INTERVAL 30 DAY)) ON DUPLICATE KEY UPDATE data = VALUES(data), expires_at = VALUES(expires_at)");
        $session_data = json_encode($_SESSION);
        $session_stmt->bind_param("sis", session_id(), $user['id'], $session_data);
        $session_stmt->execute();
        $session_stmt->close();
        
        // Update last login time (optional)
        $update_stmt = $conn->prepare("UPDATE users SET updated_at = NOW() WHERE id = ?");
        $update_stmt->bind_param("i", $user['id']);
        $update_stmt->execute();
        $update_stmt->close();
        
        $response = array(
            'success' => true,
            'message' => 'Login successful!',
            'user' => array(
                'id' => $user['id'],
                'name' => $user['name'],
                'email' => $user['email'],
                'role' => $user['role']
            ),
            'token' => $token,
            'redirect' => $user['role'] === 'admin' ? 'admin.html' : 'index.html'
        );
        
        error_log("Login successful for user ID: {$user['id']}, Email: $email");
    }
    
    // Set remember me cookie if requested
    if ($remember) {
        $cookie_value = base64_encode($email . ':' . time());
        setcookie('tedx_remember', $cookie_value, time() + (30 * 24 * 60 * 60), '/', '', false, true); // 30 days, HTTP only
    }
    
} catch (Exception $e) {
    // Error response
    $response = array(
        'success' => false,
        'message' => $e->getMessage(),
        'error_code' => $e->getCode()
    );
    
    // Log the error
    error_log("Login error: " . $e->getMessage() . " for email: " . ($email ?? 'unknown'));
    
    // Set HTTP status code for client-side error handling
    http_response_code(401);
    
} finally {
    // Close database connection if it exists
    if (isset($conn) && $conn instanceof mysqli) {
        $conn->close();
    }
}

// Send JSON response
echo json_encode($response);
exit;
?>