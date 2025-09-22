import connectDB from '../_lib/db.js'
import Guest from '../_lib/models/guest.js'
import { generateGuestToken, setTokenCookie } from '../_lib/auth.js'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  try {
    await connectDB()

    const { preferences = {} } = req.body
    
    // Get client info for tracking
    const ipAddress = req.headers['x-forwarded-for'] || req.connection?.remoteAddress || 'unknown'
    const userAgent = req.headers['user-agent'] || 'unknown'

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

    // Enable CORS
    res.setHeader('Access-Control-Allow-Origin', req.headers.origin || '*')
    res.setHeader('Access-Control-Allow-Credentials', 'true')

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
}
