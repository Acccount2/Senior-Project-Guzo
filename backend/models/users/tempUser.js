// This file defines the TempUser model, which holds account details during the
// signup verification step. A record stays until the email verification code
// is confirmed, and it carries an expiry timestamp plus a helper that compares
// a plain password candidate against the stored value.

import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import crypto from "crypto";

// Schema that describes a temporary account awaiting email verification.
const tempUserSchema = new mongoose.Schema({
  firstName: { type: String, required: true, trim: true, maxlength: 50 },
  lastName: { type: String, required: true, trim: true, maxlength: 50 },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 8 },
  phone: { type: String },
  nationality: { type: String },
  // Stores a hash of the emailed verification code, never the raw value.
  verificationCode: { type: String, required: true },
  verificationAttempts: { type: Number, default: 0 },
  expiresAt: { type: Date, required: true },
}, { timestamps: true });

// Method that checks a plain password candidate against the stored value.
tempUserSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Hashes a raw verification code so only the digest is persisted.
tempUserSchema.statics.hashCode = (rawCode) =>
  crypto.createHash("sha256").update(String(rawCode)).digest("hex");

export default mongoose.model("TempUser", tempUserSchema);
