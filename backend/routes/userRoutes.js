
const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");

const multer = require("multer");
const userController = require("../controllers/userController");

// Photo Storage Settings
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/");
    },

    filename: (req, file, cb) => {
        cb(null, Date.now() + "-" + file.originalname);
    }
});

const upload = multer({ storage: storage });

// Registration Route
router.post(
    "/register",
    upload.single("photo"),
    userController.registerUser
);

// Login Route
router.post(
    "/login",
    upload.single("photo"),
    userController.loginUser
);

// Protected Dashboard Route
router.get(
    "/dashboard",
    authMiddleware,
    (req, res) => {
        res.status(200).json({
            message: "Welcome to SheSafe Dashboard!",
            user_id: req.user.user_id,
            phone: req.user.phone
        });
    }
);

// Logout Route
router.post("/logout", (req, res) => {

    res.clearCookie("token", {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        path: "/"
    });

    res.status(200).json({
        message: "Logout Successful!"
    });

});

module.exports = router;
