
const emailForm = document.getElementById("emailForm");
const otpForm = document.getElementById("otpForm");
const resetForm = document.getElementById("resetForm");

const emailInput = document.getElementById("email");
const otpInput = document.getElementById("otp");

const message = document.getElementById("message");
const heading = document.getElementById("heading");
const description = document.getElementById("description");

const otpTimer = document.getElementById("otpTimer");
const resendBtn = document.getElementById("resendBtn");
const verifyBtn = otpForm.querySelector('button[type="submit"]');

let verifiedEmail = "";
let resetToken = "";

let timerInterval;
let remainingTime = 300;
let resendInterval;
let resendRemaining = 30;


// COMMON API FUNCTION

async function apiRequest(url, body) {

    const response = await fetch(url, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Something went wrong.");
    }

    return data;
}


// OTP COUNTDOWN TIMER

function startOTPTimer() {

    clearInterval(timerInterval);

    remainingTime = 300;

    updateOTPTimer();

    timerInterval = setInterval(function() {

        remainingTime--;

        updateOTPTimer();

        if (remainingTime <= 0) {

            clearInterval(timerInterval);

            otpTimer.textContent = "OTP expired. Please request a new OTP.";

            verifyBtn.disabled = true;

            message.textContent = "Your OTP has expired.";

        }

    }, 1000);
}


function updateOTPTimer() {

    const minutes = Math.floor(remainingTime / 60);
    const seconds = remainingTime % 60;

    otpTimer.textContent =
        `OTP expires in ${minutes}:${String(seconds).padStart(2, "0")}`;

}


// RESEND BUTTON COOLDOWN

function startResendTimer() {

    clearInterval(resendInterval);

    resendRemaining = 30;

    resendBtn.disabled = true;

    resendBtn.textContent = `Resend OTP (${resendRemaining}s)`;

    resendInterval = setInterval(function() {

        resendRemaining--;

        if (resendRemaining <= 0) {

            clearInterval(resendInterval);

            resendBtn.disabled = false;
            resendBtn.textContent = "Resend OTP";

        } else {

            resendBtn.textContent = `Resend OTP (${resendRemaining}s)`;

        }

    }, 1000);

}


// STEP 1: SEND OTP

emailForm.addEventListener("submit", async function(e) {

    e.preventDefault();

    const email = emailInput.value.trim();

    if (!email) {
        message.textContent = "Please enter your registered email.";
        return;
    }

    const submitBtn = emailForm.querySelector('button[type="submit"]');

    submitBtn.disabled = true;
    message.textContent = "Sending OTP...";

    try {

        const data = await apiRequest(
            "/api/auth/forgot-password",
            { email }
        );

        verifiedEmail = email;

        emailForm.hidden = true;
        otpForm.hidden = false;

        heading.textContent = "Verify Your Email";

        description.textContent =
            "Enter the 6-digit OTP sent to your registered email.";

        message.textContent =
            data.message || "OTP request processed.";

        startOTPTimer();
        startResendTimer();

    } catch(error) {

        message.textContent = error.message;

    } finally {

        submitBtn.disabled = false;

    }

});


// STEP 2: VERIFY OTP

otpForm.addEventListener("submit", async function(e) {

    e.preventDefault();

    const otp = otpInput.value.trim();

    if (!/^[0-9]{6}$/.test(otp)) {

        message.textContent = "Please enter a valid 6-digit OTP.";
        return;

    }

    if (remainingTime <= 0) {

        message.textContent = "OTP expired. Please request a new OTP.";
        return;

    }

    verifyBtn.disabled = true;
    message.textContent = "Verifying OTP...";

    try {

        const data = await apiRequest(
            "/api/auth/verify-reset-otp",
            {
                email: verifiedEmail,
                otp: otp
            }
        );

        resetToken = data.resetToken;

        clearInterval(timerInterval);
        clearInterval(resendInterval);

        otpForm.hidden = true;
        resetForm.hidden = false;

        heading.textContent = "Create New Password";

        description.textContent =
            "Enter your new password below.";

        message.textContent = "Email verified successfully!";

    } catch(error) {

        message.textContent = error.message;

    } finally {

        if (remainingTime > 0) {
            verifyBtn.disabled = false;
        }

    }

});


// STEP 2.1: RESEND OTP

resendBtn.addEventListener("click", async function() {

    resendBtn.disabled = true;
    message.textContent = "Sending new OTP...";

    try {

        const data = await apiRequest(
            "/api/auth/forgot-password",
            { email: verifiedEmail }
        );

        otpInput.value = "";

        verifyBtn.disabled = false;

        message.textContent =
            data.message || "A new OTP request has been sent.";

        startOTPTimer();
        startResendTimer();

    } catch(error) {

        message.textContent = error.message;
        resendBtn.disabled = false;

    }

});


// STEP 3: RESET PASSWORD

resetForm.addEventListener("submit", async function(e) {

    e.preventDefault();

    const newPassword =
        document.getElementById("newPassword").value;

    const confirmPassword =
        document.getElementById("confirmPassword").value;

    if (newPassword.length < 8) {

        message.textContent =
            "Password must contain at least 8 characters.";

        return;

    }

    if (newPassword !== confirmPassword) {

        message.textContent = "Passwords do not match.";
        return;

    }

    const submitBtn = resetForm.querySelector('button[type="submit"]');

    submitBtn.disabled = true;
    message.textContent = "Updating password...";

    try {

        const data = await apiRequest(
            "/api/auth/reset-password",
            {
                email: verifiedEmail,
                resetToken: resetToken,
                newPassword: newPassword
            }
        );

        heading.textContent = "Password Updated! 🌸";

        description.textContent =
            "Your password has been changed successfully.";

        resetForm.hidden = true;

        message.textContent =
            data.message || "You can now login with your new password.";

        setTimeout(function() {

            window.location.href = "login.html";

        }, 2000);

    } catch(error) {

        message.textContent = error.message;

    } finally {

        submitBtn.disabled = false;

    }

});
