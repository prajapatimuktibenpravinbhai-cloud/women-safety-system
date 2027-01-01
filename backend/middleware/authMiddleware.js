
const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
    try {

        // Get JWT Token from Cookie
        const token = req.cookies.token;

        if (!token) {
            return res.status(401).json({
                message: "Access Denied! Please Login."
            });
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.user = decoded;

        next();

    } catch (error) {

        return res.status(401).json({
            message: "Invalid or Expired Token!"
        });

    }
};

module.exports = authMiddleware;
