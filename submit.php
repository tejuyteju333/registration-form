<?php
// Server-side validation and result display for Multi-Step Registration Form (no database)

// Escape output safely to prevent XSS
function safe($value) {
    return htmlspecialchars($value, ENT_QUOTES, "UTF-8");
}

$errors = [];
$isPost = ($_SERVER["REQUEST_METHOD"] === "POST");

// Initialize all fields
$name = $email = $phone = $dob = $gender = "";
$usn = $branch = $semester = "";
$address = $city = $state = $pincode = "";

if ($isPost) {
    // Phase 1: Personal Details
    $name   = trim($_POST["name"] ?? "");
    $email  = trim($_POST["email"] ?? "");
    $phone  = trim($_POST["phone"] ?? "");
    $dob    = trim($_POST["dob"] ?? "");
    $gender = trim($_POST["gender"] ?? "");

    // Phase 2: Academic Details
    $usn      = strtoupper(trim($_POST["usn"] ?? ""));
    $branch   = trim($_POST["branch"] ?? "");
    $semester = trim($_POST["semester"] ?? "");

    // Phase 3: Address Details
    $address = trim($_POST["address"] ?? "");
    $city    = trim($_POST["city"] ?? "");
    $state   = trim($_POST["state"] ?? "");
    $pincode = trim($_POST["pincode"] ?? "");

    // Allowlists for radio and dropdown inputs
    $allowedGenders   = ["Male", "Female", "Other"];
    $allowedBranches  = ["CSE", "ISE", "ECE", "EEE", "ME", "CV", "AI & ML", "Other"];
    $allowedSemesters = ["1", "2", "3", "4", "5", "6", "7", "8"];

    // --- Validate Phase 1: Personal Details ---
    if ($name === "" || !preg_match("/^[A-Za-z\s.]{2,60}$/", $name)) {
        $errors[] = "Full Name is required and must contain only letters and spaces (2–60 characters).";
    }
    if ($email === "" || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $errors[] = "Please enter a valid email address.";
    }
    if ($phone === "" || !preg_match("/^[0-9]{10}$/", $phone)) {
        $errors[] = "Phone number must be exactly 10 digits.";
    }
    $dobDate = DateTime::createFromFormat("Y-m-d", $dob);
    $today   = new DateTime("today");
    if ($dob === "" || !$dobDate || $dobDate->format("Y-m-d") !== $dob || $dobDate > $today) {
        $errors[] = "Please provide a valid past date of birth.";
    }
    if (!in_array($gender, $allowedGenders, true)) {
        $errors[] = "Please select a valid gender option.";
    }

    // --- Validate Phase 2: Academic Details ---
    if ($usn === "" || !preg_match("/^[0-9][A-Z]{2}[0-9]{2}[A-Z]{2}[0-9]{3}$/", $usn)) {
        $errors[] = "USN must be a valid 10-character format (e.g., 1XX23CS001).";
    }
    if (!in_array($branch, $allowedBranches, true)) {
        $errors[] = "Please select a valid branch.";
    }
    if (!in_array($semester, $allowedSemesters, true)) {
        $errors[] = "Please select a valid semester (1–8).";
    }

    // --- Validate Phase 3: Address Details ---
    if ($address === "" || strlen($address) < 5) {
        $errors[] = "Street / area address is required (at least 5 characters).";
    }
    if ($city === "" || !preg_match("/^[A-Za-z\s.\-]{2,50}$/", $city)) {
        $errors[] = "Please enter a valid city name.";
    }
    if ($state === "" || !preg_match("/^[A-Za-z\s.]{2,50}$/", $state)) {
        $errors[] = "Please enter a valid state name.";
    }
    if ($pincode === "" || !preg_match("/^[1-9][0-9]{5}$/", $pincode)) {
        $errors[] = "PIN code must be a valid 6-digit number.";
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Registration Summary</title>
  <link rel="stylesheet" href="css/style.css">
</head>
<body>
  <header class="page-header">
    <h1>Student Registration Summary</h1>
    <p>Server-side PHP Validation Result</p>
  </header>

  <main class="container">
    <section class="form-card">
      <?php if (!$isPost): ?>
        <!-- Direct GET access without submitting the form -->
        <div class="error-banner">
          <strong>Invalid Access:</strong> Please complete and submit the registration form first.
        </div>
        <div class="btn-group">
          <a href="index.html" class="btn">Go to Registration Form</a>
        </div>

      <?php elseif (!empty($errors)): ?>
        <!-- Server-side validation errors -->
        <div class="error-banner">
          <strong>Registration failed. Please fix the following errors:</strong>
          <ul>
            <?php foreach ($errors as $error): ?>
              <li><?php echo safe($error); ?></li>
            <?php endforeach; ?>
          </ul>
        </div>
        <div class="btn-group">
          <a href="index.html" class="btn">Back to Form</a>
        </div>

      <?php else: ?>
        <!-- All phases validated successfully -->
        <div class="success-banner">
          <strong>Success!</strong> All registration details passed PHP validation (no database used).
        </div>

        <h2>Submitted Student Details</h2>
        <div class="table-wrapper">
          <table class="result-table">
            <tbody>
              <tr class="section-row">
                <th colspan="2">Personal Details</th>
              </tr>
              <tr>
                <th>Full Name</th>
                <td><?php echo safe($name); ?></td>
              </tr>
              <tr>
                <th>Email Address</th>
                <td><?php echo safe($email); ?></td>
              </tr>
              <tr>
                <th>Phone Number</th>
                <td><?php echo safe($phone); ?></td>
              </tr>
              <tr>
                <th>Date of Birth</th>
                <td><?php echo safe($dob); ?></td>
              </tr>
              <tr>
                <th>Gender</th>
                <td><?php echo safe($gender); ?></td>
              </tr>

              <tr class="section-row">
                <th colspan="2">Academic Details</th>
              </tr>
              <tr>
                <th>USN</th>
                <td><?php echo safe($usn); ?></td>
              </tr>
              <tr>
                <th>Branch</th>
                <td><?php echo safe($branch); ?></td>
              </tr>
              <tr>
                <th>Semester</th>
                <td><?php echo safe($semester); ?></td>
              </tr>

              <tr class="section-row">
                <th colspan="2">Address Details</th>
              </tr>
              <tr>
                <th>Street / Area</th>
                <td><?php echo nl2br(safe($address)); ?></td>
              </tr>
              <tr>
                <th>City</th>
                <td><?php echo safe($city); ?></td>
              </tr>
              <tr>
                <th>State</th>
                <td><?php echo safe($state); ?></td>
              </tr>
              <tr>
                <th>PIN Code</th>
                <td><?php echo safe($pincode); ?></td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="btn-group">
          <button type="button" class="btn" onclick="window.print()">Print Summary</button>
          <a href="index.html" class="btn btn-secondary">Register Another Student</a>
        </div>
      <?php endif; ?>
    </section>
  </main>

  <footer class="page-footer">
    <p>&copy; 2026 Student Registration Demo | PHP htmlspecialchars() Output</p>
  </footer>
</body>
</html>
