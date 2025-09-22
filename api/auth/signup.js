import connectDB from '../_lib/db.js'
import User from '../_lib/models/user.js'
import Guest from '../_lib/models/guest.js'
import { validateEmail, generateUserToken, setTokenCookie } from '../_lib/auth.js'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  try {
    await connectDB()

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

    // Enable CORS
    res.setHeader('Access-Control-Allow-Origin', req.headers.origin || '*')
    res.setHeader('Access-Control-Allow-Credentials', 'true')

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
}
