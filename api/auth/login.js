import connectDB from '../_lib/db.js'
import User from '../_lib/models/user.js'
import { validateEmail, generateUserToken, setTokenCookie } from '../_lib/auth.js'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  try {
    await connectDB()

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

    // Enable CORS
    res.setHeader('Access-Control-Allow-Origin', req.headers.origin || '*')
    res.setHeader('Access-Control-Allow-Credentials', 'true')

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
}
