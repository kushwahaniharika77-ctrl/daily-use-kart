
import jwt from "jsonwebtoken";

const authMiddleware = (req, res, next) => {
  try {
    // 1. Get authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        success: false,
        error: "Authorization header missing",
        data: null,
        message: "Please login first"
      });
    }

    // 2. Check Bearer token format
    if (!authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        error: "Invalid authorization header",
        data: null,
        message: "Please provide a valid Bearer token"
      });
    }

    // 3. Extract token
    const token = authHeader.slice(7).trim();

    if (!token) {
      return res.status(401).json({
        success: false,
        error: "Token missing",
        data: null,
        message: "Please provide token"
      });
    }

    // 4. Check JWT secret
    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
      console.error("JWT_SECRET is not configured");

      return res.status(500).json({
        success: false,
        error: "Server configuration error",
        data: null,
        message: "Authentication service is unavailable"
      });
    }

    // 5. Verify token
    const decoded = jwt.verify(token, jwtSecret);

    // 6. Attach authenticated user to request
    req.user = decoded;

    // 7. Continue to the next middleware/controller
    return next();

  } catch (err) {
    // Handle invalid or expired JWT
    if (
      err.name === "JsonWebTokenError" ||
      err.name === "TokenExpiredError" ||
      err.name === "NotBeforeError"
    ) {
      return res.status(401).json({
        success: false,
        error: err.name,
        data: null,
        message: "Invalid or expired token"
      });
    }

    // Handle unexpected server errors
    console.error("Authentication middleware error:", err);

    return res.status(500).json({
      success: false,
      error: "Internal server error",
      data: null,
      message: "Authentication failed"
    });
  }
};

export default authMiddleware;
