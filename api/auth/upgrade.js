import connectDB from '../_lib/db.js'
import User from '../_lib/models/user.js'
import Guest from '../_lib/models/guest.js'
import { validateEmail, generateUserToken, setTokenCookie, authenticateToken } from '../_lib/auth.js'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  try {
    await connectDB()

    // Authenticate the current user (should be guest)
    const authResult = await authenticateToken(req)
    if (authResult.error) {
      return res.status(authResult.status).json({ message: authResult.error })
    }

    // Only guests can upgrade
    if (authResult.user.type !== 'guest') {
      return res.status(400).json({ message: "Only guest accounts can be upgraded" })
    }

    const { fullName, email, password } = req.body
    const guest = authResult.user.guest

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

    // Enable CORS
    res.setHeader('Access-Control-Allow-Origin', req.headers.origin || '*')
    res.setHeader('Access-Control-Allow-Credentials', 'true')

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
}
