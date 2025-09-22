import mongoose from "mongoose"
import { v4 as uuidv4 } from "uuid"

/**
 * Guest Schema for anonymous users
 * Handles temporary sessions with limited access
 */
const guestSchema = new mongoose.Schema({
  guestId: {
    type: String,
    required: true,
    unique: true,
    default: () => uuidv4() // Generate unique guest ID
  },
  sessionData: {
    // Store chat history, preferences, etc.
    chatHistory: [{
      message: String,
      response: String,
      timestamp: { type: Date, default: Date.now }
    }],
    preferences: {
      language: { type: String, default: 'en' },
      theme: { type: String, default: 'light' }
    },
    // Track limited usage (e.g., number of chats)
    usageCount: { type: Number, default: 0 },
    lastActivity: { type: Date, default: Date.now }
  },
  // IP tracking for security
  ipAddress: String,
  userAgent: String,
  
  // Expiration handling
  expiresAt: {
    type: Date,
    default: () => new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
    index: { expireAfterSeconds: 0 } // MongoDB TTL index
  },
  
  // Track if upgraded to full account
  upgradedToUserId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
})

// Index already defined in schema for guestId (unique) and expiresAt (TTL)
// Additional indexes
guestSchema.index({ ipAddress: 1, createdAt: -1 })

// Method to extend session
guestSchema.methods.extendSession = function(hours = 24) {
  this.expiresAt = new Date(Date.now() + hours * 60 * 60 * 1000)
  this.sessionData.lastActivity = new Date()
  return this.save()
}

// Method to update usage count
guestSchema.methods.incrementUsage = function() {
  this.sessionData.usageCount += 1
  this.sessionData.lastActivity = new Date()
  return this.save()
}

// Method to add chat to history
guestSchema.methods.addChatHistory = function(message, response) {
  this.sessionData.chatHistory.push({
    message,
    response,
    timestamp: new Date()
  })
  
  // Keep only last 50 chats to manage storage
  if (this.sessionData.chatHistory.length > 50) {
    this.sessionData.chatHistory = this.sessionData.chatHistory.slice(-50)
  }
  
  return this.save()
}

// Static method to cleanup expired sessions
guestSchema.statics.cleanupExpiredSessions = function() {
  return this.deleteMany({ expiresAt: { $lt: new Date() } })
}

export default mongoose.models.Guest || mongoose.model("Guest", guestSchema)
