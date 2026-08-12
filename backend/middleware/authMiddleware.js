import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Protect routes by checking for valid JWT token in Authorization header
export const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Get token from Bearer format "Bearer <token>"
      token = req.headers.authorization.split(' ')[1];

      // Verify token payload
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || 'fallback_secret_key_12345'
      );

      // Attach user to request object (excluding password)
      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        return res.status(401).json({ success: false, message: 'User not found' });
      }

      next();
    } catch (error) {
      console.error('JWT Authentication Error:', error.message);
      return res.status(401).json({ success: false, message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized, no token provided' });
  }
};

// Restrict access to specified roles (e.g. 'admin' or 'student')
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `User role '${req.user?.role || 'unknown'}' is not authorized to access this route`
      });
    }
    next();
  };
};
