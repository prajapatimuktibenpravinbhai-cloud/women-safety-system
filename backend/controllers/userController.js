const User = require("../models/userModel");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// ================= REGISTER USER =================

exports.registerUser = async (req, res) => {
    try {
        const {
            full_name,
            phone,
            email,
            gender,
            password,
            confirmPassword,
            terms_accepted
        } = req.body;

        // Required Fields Validation
        if (
            !full_name ||
            !phone ||
            !email ||
            !gender ||
            !password ||
            !confirmPassword ||
            !req.file
        ) {
            return res.status(400).json({
                message: "All fields including Email and Live Photo are required!"
            });
        }

        // Phone Validation
        if (!/^[0-9]{10}$/.test(phone)) {
            return res.status(400).json({
                message: "Enter valid 10 digit phone number!"
            });
        }

        // Email Validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email)) {
            return res.status(400).json({
                message: "Enter valid Email Address!"
            });
        }

        // Password Match
        if (password !== confirmPassword) {
            return res.status(400).json({
                message: "Passwords do not match!"
            });
        }

        // Terms Validation
        if (
            terms_accepted !== "true" &&
            terms_accepted !== true
        ) {
            return res.status(400).json({
                message: "Please accept Terms and Conditions!"
            });
        }

        const photo_path = req.file.filename;

        // Password Hashing
        const hashedPassword = await bcrypt.hash(password, 10);

        // User Data
        const userData = [
            full_name,
            phone,
            email.trim().toLowerCase(),
            gender,
            hashedPassword,
            photo_path,
            true
        ];

        // Save User
        User.create(userData, (err, result) => {

            if (err) {

                if (err.code === "ER_DUP_ENTRY") {
                    return res.status(409).json({
                        message: "Phone Number or Email already registered!"
                    });
                }

                console.log(err);

                return res.status(500).json({
                    message: "Registration Failed!"
                });
            }

            return res.status(201).json({
                message: "Registration Successful!",
                user_id: result.insertId,
                photo: photo_path
            });

        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({
            message: "Server Error!"
        });

    }
};


// ================= LOGIN USER =================

exports.loginUser = async (req, res) => {
    try {

        const { phone, password, rememberMe } = req.body;

        if (!phone || !password || !req.file) {
            return res.status(400).json({
                message: "Phone, Password and Live Photo are required!"
            });
        }

        if (!/^[0-9]{10}$/.test(phone)) {
            return res.status(400).json({
                message: "Enter valid 10 digit phone number!"
            });
        }

        User.findByPhone(phone, async (err, result) => {

            try {

                if (err) {
                    console.log(err);

                    return res.status(500).json({
                        message: "Login Failed!"
                    });
                }

                if (result.length === 0) {
                    return res.status(404).json({
                        message: "User not registered!"
                    });
                }

                const user = result[0];

                const isMatch = await bcrypt.compare(
                    password,
                    user.password
                );

                if (!isMatch) {
                    return res.status(401).json({
                        message: "Invalid Phone Number or Password!"
                    });
                }

                // Remember Me ON = 7 Days
                // Remember Me OFF = 1 Hour

                const isRememberMe =
                    rememberMe === "true" ||
                    rememberMe === true;

                const tokenExpiry = isRememberMe ? "7d" : "1h";

                const cookieExpiry = isRememberMe
                    ? 7 * 24 * 60 * 60 * 1000
                    : 60 * 60 * 1000;

                // Generate JWT Token

                const token = jwt.sign(
                    {
                        user_id: user.user_id,
                        phone: user.phone
                    },
                    process.env.JWT_SECRET,
                    {
                        expiresIn: tokenExpiry
                    }
                );

                // Store JWT in HttpOnly Cookie

                res.cookie("token", token, {
                    httpOnly: true,
                    secure: false,
                    sameSite: "lax",
                    maxAge: cookieExpiry,
                    path: "/"
                });

                return res.status(200).json({
                    message: "Login Successful!",
                    user_id: user.user_id,
                    full_name: user.full_name
                });

            } catch (error) {

                console.log(error);

                return res.status(500).json({
                    message: "Server Error!"
                });

            }

        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({
            message: "Server Error!"
        });

    }
};