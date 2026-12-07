// JWT authentication middleware
const jwt = require("jsonwebtoken");
const User = require("../models/User");

module.exports = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1];

    if (!token || token === "null" || token === "undefined") {
      return res.status(401).json({
        message: "Authentication token is missing",
      });
    }

    try {
      const secret = process.env.JWT_SECRET || "default_jwt_secret_change_me";
      const decoded = jwt.verify(token, secret);

      const user = await User.findById(decoded.id).select("-password");

      if (!user) {
        return res.status(401).json({
          message: "User account no longer exists. Please log in again.",
        });
      }

      req.user = user;
      next();
    } catch (error) {
      return res.status(401).json({
        message: "Invalid or expired token. Please log in again.",
      });
    }
  } else {
    return res.status(401).json({
      message: "No token provided",
    });
  }
};
