// This file defines the TempUser model, which holds account details during the
// signup verification step. A record stays until the email verification code
// is confirmed, and it carries an expiry timestamp plus a helper that compares
// a plain password candidate against the stored value.

import mongoose from "mongoose";
import bcrypt from "bcryptjs";

// Schema that describes a temporary account awaiting email verification.
const tempUserSchema = new mongoose.Schema({
  firstName: { type: String, required: true, trim: true, maxlength: 50 },
  lastName: { type: String, required: true, trim: true, maxlength: 50 },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6 },
  phone: { type: String },
  nationality: { type: String },
  verificationCode: { type: String, required: true },
  expiresAt: { type: Date, required: true },
}, { timestamps: true });

// Method that checks a plain password candidate against the stored value.
tempUserSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

export default mongoose.model("TempUser", tempUserSchema);
