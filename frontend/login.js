
const loginForm = document.getElementById("loginForm");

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


// STOP CAMERA WHEN LEAVING PAGE

window.addEventListener("beforeunload", function () {

    if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
    }

});


// LOGIN FORM

loginForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const phone = document.getElementById("phone").value.trim();

    const password = document.getElementById("password").value;

    const aadhaar = document.getElementById("aadhaar").value.trim();


    // Error elements

    const phoneError = document.getElementById("phoneError");

    const passwordError = document.getElementById("passwordError");

    const aadhaarError = document.getElementById("aadhaarError");


    // Clear errors

    phoneError.textContent = "";
    passwordError.textContent = "";
    aadhaarError.textContent = "";

    let isValid = true;


    // PHONE VALIDATION

    const phonePattern = /^[0-9]{10}$/;

    if (phone === "") {

        phoneError.textContent =
            "Please enter your phone number.";

        isValid = false;

    } else if (!phonePattern.test(phone)) {

        phoneError.textContent =
            "Please enter a valid 10-digit phone number.";

        isValid = false;

    }


    // PASSWORD VALIDATION

    if (password === "") {

        passwordError.textContent =
            "Please enter your password.";

        isValid = false;

    }


    // AADHAAR LAST FOUR DIGITS VALIDATION

    if (aadhaar !== "" && !/^[0-9]{4}$/.test(aadhaar)) {

        aadhaarError.textContent =
            "Please enter exactly 4 digits.";

        isValid = false;

    }


    if (!isValid) {
        return;
    }


    // REGISTERED DATA

    const registeredPhone =
        localStorage.getItem("sheSafePhone");

    const registeredPassword =
        localStorage.getItem("sheSafePassword");


    // CHECK LOGIN

    if (
        phone === registeredPhone &&
        password === registeredPassword
    ) {

        localStorage.setItem(
            "sheSafeLoggedIn",
            "true"
        );

        window.location.href = "dashboard.html";

    } else {

        alert(
            "Invalid phone number or password. Please check your details."
        );

    }

});
