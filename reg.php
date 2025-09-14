<?php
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
    $required_fields = ['fullName', 'email', 'phone', 'category', 'interest'];
    foreach ($required_fields as $field) {
        if (empty($input[$field])) {
            throw new Exception("Missing required field: " . $field);
        }
    }
    
    // Sanitize and validate input data
    $fullName = trim($input['fullName']);
    $email = trim(strtolower($input['email']));
    $phone = trim($input['phone']);
    $organization = isset($input['organization']) ? trim($input['organization']) : '';
    $category = trim($input['category']);
    $interest = trim($input['interest']);
    $terms = isset($input['terms']) ? (bool)$input['terms'] : false;
    $updates = isset($input['updates']) ? (bool)$input['updates'] : false;
    
    // Validate email format
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        throw new Exception("Invalid email format");
    }
    
    // Validate phone number (basic validation)
    $phone_clean = preg_replace('/[^0-9]/', '', $phone);
    if (strlen($phone_clean) < 10) {
        throw new Exception("Invalid phone number");
    }
    
    // Validate name length
    if (strlen($fullName) < 2 || strlen($fullName) > 100) {
        throw new Exception("Name must be between 2 and 100 characters");
    }
    
    // Check if terms are accepted
    if (!$terms) {
        throw new Exception("Terms and conditions must be accepted");
    }
    
    // Validate category
    $valid_categories = ['student', 'faculty', 'professional', 'entrepreneur', 'other'];
    if (!in_array($category, $valid_categories)) {
        throw new Exception("Invalid category selected");
    }
    
    // Validate interest
    $valid_interests = ['technology', 'science', 'social', 'entrepreneurship', 'arts', 'education', 'networking'];
    if (!in_array($interest, $valid_interests)) {
        throw new Exception("Invalid interest selected");
    }
    
    // Check if email already exists
    $check_stmt = $conn->prepare("SELECT id FROM registrations WHERE email = ?");
    $check_stmt->bind_param("s", $email);
    $check_stmt->execute();
    $result = $check_stmt->get_result();
    
    if ($result->num_rows > 0) {
        throw new Exception("Email already registered");
    }
    $check_stmt->close();
    
    // Generate registration ID
    $registration_id = 'TED' . date('Y') . str_pad(rand(1, 9999), 4, '0', STR_PAD_LEFT);
    
    // Check if registration ID already exists (very unlikely, but good practice)
    $id_check_stmt = $conn->prepare("SELECT id FROM registrations WHERE registration_id = ?");
    $id_check_stmt->bind_param("s", $registration_id);
    $id_check_stmt->execute();
    $id_result = $id_check_stmt->get_result();
    
    // If ID exists, generate a new one
    while ($id_result->num_rows > 0) {
        $registration_id = 'TED' . date('Y') . str_pad(rand(1, 9999), 4, '0', STR_PAD_LEFT);
        $id_check_stmt->execute();
        $id_result = $id_check_stmt->get_result();
    }
    $id_check_stmt->close();
    
    // Prepare the INSERT statement
    $stmt = $conn->prepare("INSERT INTO registrations (registration_id, full_name, email, phone, organization, category, interest, terms_accepted, wants_updates, registration_date, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), 'pending')");
    
    if (!$stmt) {
        throw new Exception("Database prepare failed: " . $conn->error);
    }
    
    // Bind parameters
    $stmt->bind_param("sssssssii", 
        $registration_id, 
        $fullName, 
        $email, 
        $phone, 
        $organization, 
        $category, 
        $interest, 
        $terms, 
        $updates
    );
    
    // Execute the statement
    if ($stmt->execute()) {
        $user_id = $stmt->insert_id;
        
        // Log the registration
        error_log("New registration: ID=$registration_id, Email=$email, Name=$fullName");
        
        // Success response
        $response = array(
            'success' => true,
            'message' => 'Registration successful!',
            'registration_id' => $registration_id,
            'user_id' => $user_id,
            'email_sent' => false // Will be true when email functionality is added
        );
        
        // TODO: Send confirmation email
        // sendConfirmationEmail($email, $fullName, $registration_id);
        
    } else {
        throw new Exception("Registration failed: " . $stmt->error);
    }
    
    $stmt->close();
    
} catch (Exception $e) {
    // Error response
    $response = array(
        'success' => false,
        'message' => $e->getMessage(),
        'error_code' => $e->getCode()
    );
    
    // Log the error
    error_log("Registration error: " . $e->getMessage());
    
    // Set HTTP status code for client-side error handling
    http_response_code(400);
    
} finally {
    // Close database connection if it exists
    if (isset($conn) && $conn instanceof mysqli) {
        $conn->close();
    }
}

// Send JSON response
echo json_encode($response);
exit;

// Function to send confirmation email (placeholder)
function sendConfirmationEmail($email, $name, $registration_id) {
    // TODO: Implement email sending functionality
    // You can use PHPMailer, mail() function, or any email service
    
    $subject = "TEDxCUSAT 2025 - Registration Confirmation";
    $message = "
    Dear $name,
    
    Thank you for registering for TEDxCUSAT 2025!
    
    Your registration details:
    - Registration ID: $registration_id
    - Email: $email
    - Event Date: December 31, 2025
    - Venue: CUSAT Campus, Kochi
    
    We will send you further updates about the event soon.
    
    Best regards,
    TEDxCUSAT Team
    ";
    
    // Headers for HTML email
    $headers = "MIME-Version: 1.0" . "\r\n";
    $headers .= "Content-type:text/html;charset=UTF-8" . "\r\n";
    $headers .= "From: noreply@tedxcusat.com" . "\r\n";
    
    // Send email (uncomment when ready)
    // return mail($email, $subject, $message, $headers);
    
    return true; // For now, always return true
}
?>

<?php
