import mongoose from "mongoose"
import bcrypt from "bcryptjs"

/**
 * User Schema for registered users
 * Handles full authentication with email and password
 */
const userSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 50
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please enter a valid email address']
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  role: {
    type: String,
    enum: ['user', 'premium', 'admin'],
    default: 'user'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: {
    type: Date
  },
  // Track if this user was upgraded from guest
  upgradedFromGuest: {
    type: Boolean,
    default: false
  },
  guestSessionId: {
    type: String // Store original guest session ID if upgraded
  }
}, {
  timestamps: true // Adds createdAt and updatedAt
})

// Index already defined in schema with unique: true for email
// Additional indexes
userSchema.index({ createdAt: -1 })

// Hash password before saving
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next()
  
  try {
    // Hash password with higher rounds for better security
    this.password = await bcrypt.hash(this.password, 12)
    next()
  } catch (error) {
    next(error)
  }
})

// Method to compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password)
}

// Method to update last login
userSchema.methods.updateLastLogin = function() {
  this.lastLogin = new Date()
  return this.save()
}

export default mongoose.models.User || mongoose.model("User", userSchema)
