const registerForm = document.getElementById("registerForm");

registerForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword =
        document.getElementById("confirmPassword").value;

    const terms = document.getElementById("terms").checked;


    // Error elements

    const nameError = document.getElementById("nameError");
    const phoneError = document.getElementById("phoneError");
    const passwordError = document.getElementById("passwordError");
    const confirmPasswordError =
        document.getElementById("confirmPasswordError");

    const termsError = document.getElementById("termsError");


    // Clear old errors

    nameError.textContent = "";
    phoneError.textContent = "";
    passwordError.textContent = "";
    confirmPasswordError.textContent = "";
    termsError.textContent = "";


    let isValid = true;


    // Name validation

    if (name === "") {

        nameError.textContent = "Please enter your full name.";

        isValid = false;
    }


    // Phone validation

    const phonePattern = /^[0-9]{10}$/;

    if (phone === "") {

        phoneError.textContent =
            "Please enter your phone number.";

        isValid = false;

    } else if (!phonePattern.test(phone)) {

        phoneError.textContent =
            "Phone number must contain 10 digits.";

        isValid = false;
    }


    // Password validation

    if (password === "") {

        passwordError.textContent =
            "Please create a password.";

        isValid = false;

    } else if (password.length < 6) {

        passwordError.textContent =
            "Password must contain at least 6 characters.";

        isValid = false;
    }


    // Confirm password

    if (confirmPassword === "") {

        confirmPasswordError.textContent =
            "Please confirm your password.";

        isValid = false;

    } else if (password !== confirmPassword) {

        confirmPasswordError.textContent =
            "Passwords do not match.";

        isValid = false;
    }


    // Terms

    if (!terms) {

        termsError.textContent =
            "Please accept the Terms & Privacy Policy.";

        isValid = false;
    }


    // SUCCESS

    if (isValid) {

        // Save registration information
        localStorage.setItem("sheSafeName", name);
        localStorage.setItem("sheSafePhone", phone);
        localStorage.setItem("sheSafePassword", password);

        alert(
            "Registration successful! 🎉\n\nPlease login to continue."
        );

        // Go to login page
        window.location.href = "login.html";
    }

});


// Camera elements
const video = document.getElementById("cameraPreview");
const canvas = document.getElementById("photoCanvas");
const photoPreview = document.getElementById("photoPreview");

const startCamera = document.getElementById("startCamera");
const capturePhoto = document.getElementById("capturePhoto");

const cameraMessage = document.getElementById("cameraMessage");
const cameraError = document.getElementById("cameraError");

let cameraStream = null;
let capturedPhoto = null;


// OPEN CAMERA

startCamera.addEventListener("click", async function () {

    cameraError.textContent = "";

    try {

        cameraStream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: "user"
            },
            audio: false
        });

        video.srcObject = cameraStream;

        video.hidden = false;
        photoPreview.hidden = true;
        cameraMessage.hidden = true;

        capturePhoto.disabled = false;

    } catch (error) {

        cameraError.textContent =
            "Camera permission denied or camera unavailable.";

    }

});


// CAPTURE PHOTO

capturePhoto.addEventListener("click", function () {

    if (!cameraStream) {
        return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext("2d");

    context.drawImage(
        video,
        0,
        0,
        canvas.width,
        canvas.height
    );

    capturedPhoto = canvas.toDataURL("image/jpeg");

    photoPreview.src = capturedPhoto;

    photoPreview.hidden = false;
    video.hidden = true;

    cameraMessage.hidden = true;

    // Stop camera
    cameraStream.getTracks().forEach(track => track.stop());

    cameraStream = null;

    capturePhoto.disabled = true;

});