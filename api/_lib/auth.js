import jwt from "jsonwebtoken"
import User from "./models/user.js"
import Guest from "./models/guest.js"

// Input validation helper
export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

// Generate JWT token for users
export const generateUserToken = (user) => {
  return jwt.sign(
    { 
      id: user._id, 
      email: user.email, 
      name: user.fullName,
      type: 'user'
    }, 
    process.env.JWT_SECRET, 
    { expiresIn: "7d" }
  )
}

// Generate JWT token for guests
export const generateGuestToken = (guest) => {
  return jwt.sign(
    { 
      guestId: guest.guestId,
      type: 'guest'
    }, 
    process.env.JWT_SECRET, 
    { expiresIn: "24h" }
  )
}

// Set secure cookie helper
export const setTokenCookie = (res, token, maxAge = 7 * 24 * 60 * 60 * 1000) => {
  res.setHeader('Set-Cookie', 
    `token=${token}; HttpOnly; SameSite=Lax; Secure=${process.env.NODE_ENV === 'production'}; Max-Age=${maxAge / 1000}; Path=/`
  )
}

// Clear token cookie
export const clearTokenCookie = (res) => {
  res.setHeader('Set-Cookie', 
    'token=; HttpOnly; SameSite=Lax; Secure=true; Max-Age=0; Path=/'
  )
}

// Parse cookies from request
export const parseCookies = (req) => {
  const cookies = {}
  const cookieHeader = req.headers.cookie
  
  if (cookieHeader) {
    cookieHeader.split(';').forEach(cookie => {
      const [name, value] = cookie.trim().split('=')
      cookies[name] = decodeURIComponent(value)
    })
  }
  
  return cookies
}

// Authenticate token and return user data
export const authenticateToken = async (req) => {
  try {
    // Parse cookies from request
    const cookies = parseCookies(req)
    
    // Get token from cookie or Authorization header
    const token = cookies.token || 
                  (req.headers.authorization || '').replace('Bearer ', '')

    if (!token) {
      return { error: "Access token required", status: 401 }
    }

    // Verify and decode token
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    
    // Check if it's a user or guest token
    if (decoded.type === 'guest') {
      const guest = await Guest.findOne({ guestId: decoded.guestId, isActive: true })
      if (!guest) {
        return { error: "Invalid guest session", status: 401 }
      }
      
      return {
        user: {
          id: guest.guestId,
          type: 'guest',
          guest: guest
        }
      }
    } else {
      // Regular user authentication
      const user = await User.findById(decoded.id).select('-password')
      if (!user || !user.isActive) {
        return { error: "Invalid user session", status: 401 }
      }
      
      return {
        user: {
          id: user._id,
          email: user.email,
          name: user.fullName,
          role: user.role,
          type: 'user',
          user: user
        }
      }
    }
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return { error: "Token expired", status: 401 }
    } else if (error.name === 'JsonWebTokenError') {
      return { error: "Invalid token", status: 401 }
    }
    
    console.error('Auth error:', error)
    return { error: "Authentication error", status: 500 }
  }
}

// Optional authentication - doesn't fail if no token
export const optionalAuth = async (req) => {
  try {
    const result = await authenticateToken(req)
    if (result.error) {
      return { user: null }
    }
    return result
  } catch (error) {
    return { user: null }
  }
}
