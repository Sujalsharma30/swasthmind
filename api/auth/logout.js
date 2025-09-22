import connectDB from '../_lib/db.js'
import { clearTokenCookie } from '../_lib/auth.js'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  try {
    await connectDB()

    // Clear the token cookie
    clearTokenCookie(res)

    // Enable CORS
    res.setHeader('Access-Control-Allow-Origin', req.headers.origin || '*')
    res.setHeader('Access-Control-Allow-Credentials', 'true')

    res.json({ message: "Logged out successfully" })
  } catch (err) {
    console.error('Logout error:', err)
    
    // Clear cookie even on error
    clearTokenCookie(res)
    
    // Enable CORS even on error
    res.setHeader('Access-Control-Allow-Origin', req.headers.origin || '*')
    res.setHeader('Access-Control-Allow-Credentials', 'true')
    
    res.json({ message: "Logged out successfully" })
  }
}
