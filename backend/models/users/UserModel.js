// This file defines the User model, the main account record for the platform.
// It holds profile and role information, hashes the password before a save,
// and exposes helpers for password comparison, a display name, and a safe
// JSON shape that never exposes the stored password.

import mongoose from "mongoose";
import bcrypt from "bcryptjs";

// Schema that describes a user account and its preferences.
const userSchema = new mongoose.Schema({
  avatar: { type: String, default: null },
  firstName: { type: String, required: true, trim: true, maxlength: 50 },
  lastName: { type: String, required: true, trim: true, maxlength: 50 },
  email: { type: String, required: true, unique: true, lowercase: true, match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, "Please enter a valid email"] },
  password: { type: String, required: true, minlength: 8, select: false },
  phone: { type: String, trim: true },
  dateOfBirth: { type: Date },
  nationality: { type: String, trim: true },
  bio: { type: String, maxlength: 500 },
  preferences: {
    favoriteDestinations: [{ type: mongoose.Schema.Types.ObjectId, ref: "Destination" }],
    favoriteTours: [{ type: mongoose.Schema.Types.ObjectId, ref: "Tour" }],
    travelStyle: { type: String, enum: ["adventure", "cultural", "relaxation", "wildlife", "historical", "spiritual"], default: "cultural" },
    budget: { type: String, enum: ["budget", "mid-range", "luxury"], default: "mid-range" },
  },
  role: { type: String, enum: ["user", "provider", "admin"], default: "user" },
  isActive: { type: Boolean, default: true },
  isVerified: { type: Boolean, default: false },
  verificationCode: {type: String},
  emailVerified: { type: Boolean, default: false },
  lastLogin: { type: Date },
  // Stores a hash of the password reset token, never the raw value.
  resetPasswordTokenHash: { type: String, select: false },
  resetPasswordExpires: { type: Date, select: false },
  passwordChangedAt: { type: Date },
  // Brute force protection: a sliding failed attempt counter and a temporary lock window.
  failedLoginAttempts: { type: Number, default: 0 },
  lockUntil: { type: Date, default: null },
  // Bumped to invalidate every previously issued access token for this account.
  tokenVersion: { type: Number, default: 0 },
  roleDetails: {
    type: mongoose.Schema.Types.Mixed,
    default: {},
  },
}, { timestamps: true });

// Index that speeds up lookups that filter users by role.
userSchema.index({ role: 1 });

// Hook that hashes a changed password with bcrypt before the document saves.
userSchema.pre("save", async function(next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Method that checks a plain password candidate against the stored hash.
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Virtual field that combines the first and last name for display.
userSchema.virtual("fullName").get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Method that strips secrets before the user is sent to a client.
userSchema.methods.toJSON = function() {
  const user = this.toObject();
  delete user.password;
  delete user.verificationCode;
  delete user.resetPasswordTokenHash;
  delete user.resetPasswordExpires;
  return user;
};

export default mongoose.model("User", userSchema);
