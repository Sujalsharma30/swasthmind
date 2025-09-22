import connectDB from '../_lib/db.js'
import { optionalAuth } from '../_lib/auth.js'

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  try {
    await connectDB()

    const authResult = await optionalAuth(req)
    
    // Enable CORS
    res.setHeader('Access-Control-Allow-Origin', req.headers.origin || '*')
    res.setHeader('Access-Control-Allow-Credentials', 'true')

    if (!authResult.user) {
      return res.status(200).json({ user: null })
    }

    if (authResult.user.type === 'guest') {
      return res.json({
        user: {
          id: authResult.user.id,
          type: 'guest',
          preferences: authResult.user.guest.sessionData.preferences,
          usageCount: authResult.user.guest.sessionData.usageCount,
          expiresAt: authResult.user.guest.expiresAt
        }
      })
    } else {
      return res.json({
        user: {
          id: authResult.user.id,
          name: authResult.user.name,
          email: authResult.user.email,
          role: authResult.user.role,
          type: 'user'
        }
      })
    }
  } catch (err) {
    console.error('Get user error:', err)
    
    // Enable CORS even on error
    res.setHeader('Access-Control-Allow-Origin', req.headers.origin || '*')
    res.setHeader('Access-Control-Allow-Credentials', 'true')
    
    return res.status(200).json({ user: null })
  }
}
