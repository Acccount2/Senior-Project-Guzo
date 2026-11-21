// This file defines the RefreshToken model, the server side record of every
// active login session. Only a hash of the refresh token is stored so a leaked
// database cannot be replayed against the API. Records rotate on every refresh
// and are revoked on logout, password change or reuse detection.

import mongoose from "mongoose";
import crypto from "crypto";

const refreshTokenSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  tokenHash: { type: String, required: true, unique: true, index: true },
  expiresAt: { type: Date, required: true },
  revokedAt: { type: Date, default: null },
  replacedByHash: { type: String, default: null },
  userAgent: { type: String, default: null },
  ip: { type: String, default: null },
}, { timestamps: true });

// Expired sessions are removed automatically by MongoDB.
refreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Hashes a raw refresh token so only the digest is ever persisted.
refreshTokenSchema.statics.hashToken = (rawToken) =>
  crypto.createHash("sha256").update(String(rawToken)).digest("hex");

export default mongoose.model("RefreshToken", refreshTokenSchema);
