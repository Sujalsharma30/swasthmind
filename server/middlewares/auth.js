import jwt from "jsonwebtoken"
import User from "../models/user.js"
import Guest from "../models/guest.js"

/**
 * Middleware to verify JWT token and authenticate user
 * Supports both regular users and guest sessions
 */
export const authenticateToken = async (req, res, next) => {
  try {
    // Get token from cookie or Authorization header
    const token = req.cookies.token || 
                  (req.headers.authorization || '').replace('Bearer ', '')

    if (!token) {
      return res.status(401).json({ message: "Access token required" })
    }

    // Verify and decode token
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    
    // Check if it's a user or guest token
    if (decoded.type === 'guest') {
      const guest = await Guest.findOne({ guestId: decoded.guestId, isActive: true })
      if (!guest) {
        return res.status(401).json({ message: "Invalid guest session" })
      }
      
      req.user = {
        id: guest.guestId,
        type: 'guest',
        guest: guest
      }
    } else {
      // Regular user authentication
      const user = await User.findById(decoded.id).select('-password')
      if (!user || !user.isActive) {
        return res.status(401).json({ message: "Invalid user session" })
      }
      
      req.user = {
        id: user._id,
        email: user.email,
        name: user.fullName,
        role: user.role,
        type: 'user',
        user: user
      }
    }

    next()
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: "Token expired" })
    } else if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ message: "Invalid token" })
    }
    
    console.error('Auth middleware error:', error)
    return res.status(500).json({ message: "Authentication error" })
  }
}

/**
 * Middleware to verify JWT token but allow both authenticated and unauthenticated access
 * Useful for routes that have different behavior for logged-in users
 */
export const optionalAuth = async (req, res, next) => {
  try {
    // Get token from cookie or Authorization header
    const token = req.cookies.token || 
                  (req.headers.authorization || '').replace('Bearer ', '')

    if (!token) {
      req.user = null
      return next()
    }

    // Verify and decode token
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    
    // Check if it's a user or guest token
    if (decoded.type === 'guest') {
      const guest = await Guest.findOne({ guestId: decoded.guestId, isActive: true })
      if (guest) {
        req.user = {
          id: guest.guestId,
          type: 'guest',
          guest: guest
        }
      } else {
        req.user = null
      }
    } else {
      // Regular user authentication
      const user = await User.findById(decoded.id).select('-password')
      if (user && user.isActive) {
        req.user = {
          id: user._id,
          email: user.email,
          name: user.fullName,
          role: user.role,
          type: 'user',
          user: user
        }
      } else {
        req.user = null
      }
    }

    next()
  } catch (error) {
    // For optional auth, just set user to null if token is invalid
    req.user = null
    next()
  }
}

/**
 * Middleware to require user authentication (not guest)
 */
export const requireUser = async (req, res, next) => {
  await authenticateToken(req, res, () => {
    if (req.user && req.user.type === 'user') {
      next()
    } else {
      return res.status(403).json({ 
        message: "Full account required. Please sign up to access this feature.",
        requiresUpgrade: true
      })
    }
  })
}

/**
 * Middleware to require specific user roles
 */
export const requireRole = (roles = []) => {
  return async (req, res, next) => {
    await requireUser(req, res, () => {
      if (roles.includes(req.user.role)) {
        next()
      } else {
        return res.status(403).json({ 
          message: "Insufficient permissions",
          requiredRole: roles
        })
      }
    })
  }
}

/**
 * Middleware to require premium access
 */
export const requirePremium = requireRole(['premium', 'admin'])

/**
 * Middleware to require admin access
 */
export const requireAdmin = requireRole(['admin'])
