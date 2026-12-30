
const authorizeRole = (...allowedRoles) => {
  return (req, res, next) => {
    try {
      // Check whether user is authenticated
      if (!req.user) {
        return res.status(401).json({
          success: false,
          error: "Authentication required",
          data: null,
        });
      }

      // Check whether user's role is allowed
      if (!allowedRoles.includes(req.user.role)) {
        return res.status(403).json({
          success: false,
          error: "You are not authorized to access this resource",
          data: null,
        });
      }

      next();
    } catch (error) {
      return res.status(500).json({
        success: false,
        error: error.message,
        data: null,
      });
    }
  };
};

export default authorizeRole;
