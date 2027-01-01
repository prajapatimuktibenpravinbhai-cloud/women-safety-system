const db = require("../config/db");

const User = {

    // Register User
    create: (userData, callback) => {

        const sql = `INSERT INTO users
        (full_name, phone, email, gender, password, photo_path, terms_accepted)
        VALUES (?, ?, ?, ?, ?, ?, ?)`;

        db.query(sql, userData, callback);
    },

    // Login User
    findByPhone: (phone, callback) => {

        const sql = `SELECT * FROM users WHERE phone = ?`;

        db.query(sql, [phone], callback);
    },

    // Find User by Email (Forgot Password)
    findByEmail: (email, callback) => {

        const sql = `SELECT * FROM users WHERE email = ?`;

        db.query(sql, [email], callback);
    }

};

module.exports = User;