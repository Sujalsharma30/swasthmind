import express from "express"
import User from "../models/user.js"
import Guest from "../models/guest.js"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import { optionalAuth, authenticateToken } from "../middlewares/auth.js"

const router = express.Router()

// Input validation helper
const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

// Generate JWT token for users
const generateUserToken = (user) => {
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
const generateGuestToken = (guest) => {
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
const setTokenCookie = (res, token, maxAge = 7 * 24 * 60 * 60 * 1000) => {
  res.cookie("token", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: maxAge,
  })
}

// Signup - Create new user account
router.post("/signup", async (req, res) => {
  try {
    const { fullName, email, password, guestSessionId } = req.body

    // Input validation
    if (!fullName || !email || !password) {
      return res.status(400).json({ 
        message: "All fields are required", 
        errors: {
          fullName: !fullName ? "Full name is required" : null,
          email: !email ? "Email is required" : null,
          password: !password ? "Password is required" : null
        }
      })
    }

    // Validate email format
    if (!validateEmail(email)) {
      return res.status(400).json({ 
        message: "Invalid email format",
        errors: { email: "Please enter a valid email address" }
      })
    }

    // Validate password strength
    if (password.length < 6) {
      return res.status(400).json({ 
        message: "Password must be at least 6 characters long",
        errors: { password: "Password must be at least 6 characters long" }
      })
    }

    // Validate name length
    if (fullName.trim().length < 2) {
      return res.status(400).json({ 
        message: "Full name must be at least 2 characters long",
        errors: { fullName: "Full name must be at least 2 characters long" }
      })
    }

    // Check if email already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() })
    if (existingUser) {
      return res.status(400).json({ 
        message: "Email already registered",
        errors: { email: "This email is already registered. Please use a different email or try logging in." }
      })
    }

    // Handle guest session upgrade
    let guestData = null
    if (guestSessionId) {
      guestData = await Guest.findOne({ guestId: guestSessionId, isActive: true })
    }

    // Create new user
    const userData = {
      fullName: fullName.trim(),
      email: email.toLowerCase(),
      password: password
    }

    // If upgrading from guest, preserve some data
    if (guestData) {
      userData.upgradedFromGuest = true
      userData.guestSessionId = guestSessionId
    }

    const newUser = new User(userData)
    await newUser.save()

    // Update last login
    await newUser.updateLastLogin()

    // If upgrading from guest, mark guest session as upgraded
    if (guestData) {
      guestData.upgradedToUserId = newUser._id
      guestData.isActive = false
      await guestData.save()
    }

    // Generate token and set cookie
    const token = generateUserToken(newUser)
    setTokenCookie(res, token)

    // Return success response
    res.status(201).json({ 
      message: "Account created successfully",
      user: { 
        id: newUser._id, 
        name: newUser.fullName, 
        email: newUser.email,
        role: newUser.role,
        upgradedFromGuest: userData.upgradedFromGuest || false
      }
    })
  } catch (err) {
    console.error('Signup error:', err)
    
    // Handle validation errors from mongoose
    if (err.name === 'ValidationError') {
      const errors = {}
      Object.keys(err.errors).forEach(key => {
        errors[key] = err.errors[key].message
      })
      return res.status(400).json({ 
        message: "Validation failed",
        errors
      })
    }

    // Handle duplicate key error (email)
    if (err.code === 11000) {
      return res.status(400).json({ 
        message: "Email already registered",
        errors: { email: "This email is already registered" }
      })
    }

    res.status(500).json({ message: "Server error. Please try again later." })
  }
})

// Login - Authenticate user
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body

    // Input validation
    if (!email || !password) {
      return res.status(400).json({ 
        message: "Email and password are required",
        errors: {
          email: !email ? "Email is required" : null,
          password: !password ? "Password is required" : null
        }
      })
    }

    // Validate email format
    if (!validateEmail(email)) {
      return res.status(400).json({ 
        message: "Invalid email format",
        errors: { email: "Please enter a valid email address" }
      })
    }

    // Find user by email (case-insensitive)
    const user = await User.findOne({ email: email.toLowerCase() })
    if (!user) {
      return res.status(400).json({ 
        message: "Invalid credentials",
        errors: { email: "No account found with this email address" }
      })
    }

    // Check if user account is active
    if (!user.isActive) {
      return res.status(400).json({ 
        message: "Account is deactivated",
        errors: { account: "Your account has been deactivated. Please contact support." }
      })
    }

    // Verify password using the model method
    const isMatch = await user.comparePassword(password)
    if (!isMatch) {
      return res.status(400).json({ 
        message: "Invalid credentials",
        errors: { password: "Incorrect password" }
      })
    }

    // Update last login
    await user.updateLastLogin()

    // Generate token and set cookie
    const token = generateUserToken(user)
    setTokenCookie(res, token)

    // Return success response
    res.json({ 
      message: "Login successful",
      user: { 
        id: user._id, 
        name: user.fullName, 
        email: user.email,
        role: user.role
      }
    })
  } catch (err) {
    console.error('Login error:', err)
    res.status(500).json({ message: "Server error. Please try again later." })
  }
})

// Create guest session - Anonymous mode
router.post("/guest", async (req, res) => {
  try {
    const { preferences = {} } = req.body
    
    // Get client info for tracking
    const ipAddress = req.ip || req.connection.remoteAddress
    const userAgent = req.get('User-Agent')

    // Create new guest session
    const guest = new Guest({
      sessionData: {
        preferences: {
          language: preferences.language || 'en',
          theme: preferences.theme || 'light'
        },
        chatHistory: [],
        usageCount: 0,
        lastActivity: new Date()
      },
      ipAddress,
      userAgent
    })

    await guest.save()

    // Generate guest token and set cookie (24 hour expiry)
    const token = generateGuestToken(guest)
    setTokenCookie(res, token, 24 * 60 * 60 * 1000) // 24 hours

    res.status(201).json({
      message: "Guest session created",
      user: {
        id: guest.guestId,
        type: 'guest',
        preferences: guest.sessionData.preferences,
        expiresAt: guest.expiresAt
      }
    })
  } catch (err) {
    console.error('Guest creation error:', err)
    res.status(500).json({ message: "Failed to create guest session" })
  }
})

// Get current user/guest information
router.get("/me", optionalAuth, async (req, res) => {
  try {
    if (!req.user) {
      return res.status(200).json({ user: null })
    }

    if (req.user.type === 'guest') {
      return res.json({
        user: {
          id: req.user.id,
          type: 'guest',
          preferences: req.user.guest.sessionData.preferences,
          usageCount: req.user.guest.sessionData.usageCount,
          expiresAt: req.user.guest.expiresAt
        }
      })
    } else {
      return res.json({
        user: {
          id: req.user.id,
          name: req.user.name,
          email: req.user.email,
          role: req.user.role,
          type: 'user'
        }
      })
    }
  } catch (err) {
    console.error('Get user error:', err)
    return res.status(200).json({ user: null })
  }
})

// Upgrade guest account to full user account
router.post("/upgrade", authenticateToken, async (req, res) => {
  try {
    // Only guests can upgrade
    if (req.user.type !== 'guest') {
      return res.status(400).json({ message: "Only guest accounts can be upgraded" })
    }

    const { fullName, email, password } = req.body
    const guest = req.user.guest

    // Input validation (same as signup)
    if (!fullName || !email || !password) {
      return res.status(400).json({ 
        message: "All fields are required", 
        errors: {
          fullName: !fullName ? "Full name is required" : null,
          email: !email ? "Email is required" : null,
          password: !password ? "Password is required" : null
        }
      })
    }

    if (!validateEmail(email)) {
      return res.status(400).json({ 
        message: "Invalid email format",
        errors: { email: "Please enter a valid email address" }
      })
    }

    if (password.length < 6) {
      return res.status(400).json({ 
        message: "Password must be at least 6 characters long",
        errors: { password: "Password must be at least 6 characters long" }
      })
    }

    // Check if email already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() })
    if (existingUser) {
      return res.status(400).json({ 
        message: "Email already registered",
        errors: { email: "This email is already registered" }
      })
    }

    // Create user with guest session data
    const newUser = new User({
      fullName: fullName.trim(),
      email: email.toLowerCase(),
      password: password,
      upgradedFromGuest: true,
      guestSessionId: guest.guestId
    })

    await newUser.save()
    await newUser.updateLastLogin()

    // Mark guest session as upgraded
    guest.upgradedToUserId = newUser._id
    guest.isActive = false
    await guest.save()

    // Generate new user token
    const token = generateUserToken(newUser)
    setTokenCookie(res, token)

    res.status(200).json({
      message: "Account upgraded successfully",
      user: {
        id: newUser._id,
        name: newUser.fullName,
        email: newUser.email,
        role: newUser.role,
        type: 'user',
        upgradedFromGuest: true
      }
    })
  } catch (err) {
    console.error('Upgrade error:', err)
    res.status(500).json({ message: "Failed to upgrade account" })
  }
})

// Logout - Clear authentication token
router.post("/logout", optionalAuth, async (req, res) => {
  try {
    // If user is a guest, we can optionally deactivate their session
    if (req.user && req.user.type === 'guest') {
      // Optionally deactivate guest session immediately
      // await Guest.findOneAndUpdate(
      //   { guestId: req.user.id },
      //   { isActive: false }
      // )
    }

    res.clearCookie("token")
    res.json({ message: "Logged out successfully" })
  } catch (err) {
    console.error('Logout error:', err)
    res.clearCookie("token")
    res.json({ message: "Logged out successfully" })
  }
})

export default router
