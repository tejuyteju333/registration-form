// Multi-step form navigation, progress bar, and jQuery validation

$(document).ready(function () {
  var totalSteps = 4;
  var currentStep = 1;
  var stepTitles = {
    1: "Personal Details",
    2: "Academic Details",
    3: "Address Details",
    4: "Review and Submit"
  };

  // Convert USN to uppercase while typing
  $("#usn").on("input", function () {
    $(this).val($(this).val().toUpperCase());
  });

  // Allow only digits in phone and PIN code fields
  $("#phone, #pincode").on("input", function () {
    $(this).val($(this).val().replace(/\D/g, ""));
  });

  // Update the progress bar and step indicator circles
  function updateProgress(step) {
    var percent = (step / totalSteps) * 100;
    $("#progressFill").css("width", percent + "%");
    $("#progressText").text("Step " + step + " of " + totalSteps + ": " + stepTitles[step]);

    $(".step-item").each(function () {
      var itemStep = parseInt($(this).data("step"), 10);
      $(this).removeClass("active completed");
      if (itemStep < step) {
        $(this).addClass("completed");
      } else if (itemStep === step) {
        $(this).addClass("active");
      }
    });
  }

  // Show only the requested phase
  function showStep(step) {
    $(".form-step.active").removeClass("active").hide();
    var $target = $('.form-step[data-step="' + step + '"]');
    $target.addClass("active").hide().fadeIn(250);
    currentStep = step;
    updateProgress(step);
  }

  // Validate a single phase (1, 2, or 3)
  function validateStep(step) {
    var isValid = true;
    var firstInvalid = null;
    var $stepContainer = $('.form-step[data-step="' + step + '"]');

    // Helper to record an error on a field
    function setError(errorId, message, fieldSelector) {
      $(errorId).text(message);
      if (fieldSelector) {
        $(fieldSelector).addClass("invalid");
        if (!firstInvalid) {
          firstInvalid = $(fieldSelector);
        }
      }
      isValid = false;
    }

    // Clear previous errors inside this step only
    $stepContainer.find(".error-msg").text("");
    $stepContainer.find("input, select, textarea").removeClass("invalid");

    if (step === 1) {
      // Phase 1: Personal Details
      var name = $.trim($("#name").val());
      if (name === "") {
        setError("#nameError", "Full name is required.", "#name");
      } else if (!/^[A-Za-z\s.]{2,60}$/.test(name)) {
        setError("#nameError", "Use letters and spaces only (min 2 characters).", "#name");
      }

      var email = $.trim($("#email").val());
      if (email === "") {
        setError("#emailError", "Email address is required.", "#email");
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setError("#emailError", "Enter a valid email address.", "#email");
      }

      var phone = $.trim($("#phone").val());
      if (phone === "") {
        setError("#phoneError", "Phone number is required.", "#phone");
      } else if (!/^[0-9]{10}$/.test(phone)) {
        setError("#phoneError", "Enter a valid 10-digit phone number.", "#phone");
      }

      var dob = $.trim($("#dob").val());
      if (dob === "") {
        setError("#dobError", "Date of birth is required.", "#dob");
      } else {
        var dobDate = new Date(dob + "T00:00:00");
        var today = new Date();
        today.setHours(0, 0, 0, 0);
        if (isNaN(dobDate.getTime()) || dobDate > today) {
          setError("#dobError", "Please select a valid past date.", "#dob");
        }
      }

      var gender = $("input[name='gender']:checked").val();
      if (!gender) {
        setError("#genderError", "Please select your gender.", null);
      }
    } else if (step === 2) {
      // Phase 2: Academic Details
      var usn = $.trim($("#usn").val()).toUpperCase();
      if (usn === "") {
        setError("#usnError", "USN is required.", "#usn");
      } else if (!/^[0-9][A-Z]{2}[0-9]{2}[A-Z]{2}[0-9]{3}$/.test(usn)) {
        setError("#usnError", "Enter a valid 10-character USN (e.g., 1XX23CS001).", "#usn");
      }

      if ($("#branch").val() === "") {
        setError("#branchError", "Please select your branch.", "#branch");
      }

      if ($("#semester").val() === "") {
        setError("#semesterError", "Please select your semester.", "#semester");
      }
    } else if (step === 3) {
      // Phase 3: Address Details
      var address = $.trim($("#address").val());
      if (address === "") {
        setError("#addressError", "Street / area address is required.", "#address");
      } else if (address.length < 5) {
        setError("#addressError", "Address must be at least 5 characters long.", "#address");
      }

      var city = $.trim($("#city").val());
      if (city === "") {
        setError("#cityError", "City is required.", "#city");
      } else if (!/^[A-Za-z\s.\-]{2,50}$/.test(city)) {
        setError("#cityError", "Enter a valid city name.", "#city");
      }

      var state = $.trim($("#state").val());
      if (state === "") {
        setError("#stateError", "State is required.", "#state");
      } else if (!/^[A-Za-z\s.]{2,50}$/.test(state)) {
        setError("#stateError", "Enter a valid state name.", "#state");
      }

      var pincode = $.trim($("#pincode").val());
      if (pincode === "") {
        setError("#pincodeError", "PIN code is required.", "#pincode");
      } else if (!/^[1-9][0-9]{5}$/.test(pincode)) {
        setError("#pincodeError", "Enter a valid 6-digit PIN code.", "#pincode");
      }
    }

    if (!isValid && firstInvalid) {
      firstInvalid.focus();
    }

    return isValid;
  }

  // Fill the Review phase table safely using .text()
  function populateReview() {
    $("#reviewName").text($.trim($("#name").val()));
    $("#reviewEmail").text($.trim($("#email").val()));
    $("#reviewPhone").text($.trim($("#phone").val()));
    $("#reviewDob").text($.trim($("#dob").val()));
    $("#reviewGender").text($("input[name='gender']:checked").val() || "");

    $("#reviewUsn").text($.trim($("#usn").val()).toUpperCase());
    $("#reviewBranch").text($("#branch option:selected").text());
    $("#reviewSemester").text($("#semester option:selected").text());

    $("#reviewAddress").text($.trim($("#address").val()));
    $("#reviewCity").text($.trim($("#city").val()));
    $("#reviewState").text($.trim($("#state").val()));
    $("#reviewPincode").text($.trim($("#pincode").val()));
  }

  // Next button: validate current phase before advancing
  $(".next-btn").on("click", function () {
    var nextStep = parseInt($(this).data("next"), 10);
    if (validateStep(currentStep)) {
      if (nextStep === 4) {
        populateReview();
      }
      showStep(nextStep);
    }
  });

  // Back button: go back without losing any entered values
  $(".prev-btn").on("click", function () {
    var prevStep = parseInt($(this).data("prev"), 10);
    showStep(prevStep);
  });

  // Pressing Enter on inputs inside phases 1-3 triggers Next instead of early submit
  $("#registrationForm").on("keydown", "input", function (event) {
    if (event.key === "Enter" && currentStep < totalSteps) {
      event.preventDefault();
      $('.form-step[data-step="' + currentStep + '"] .next-btn').trigger("click");
    }
  });

  // Final validation check right before sending POST request to submit.php
  $("#registrationForm").on("submit", function (event) {
    for (var step = 1; step <= 3; step++) {
      if (!validateStep(step)) {
        event.preventDefault();
        showStep(step);
        return;
      }
    }
  });

  // Initialize progress bar on load
  updateProgress(1);
});
