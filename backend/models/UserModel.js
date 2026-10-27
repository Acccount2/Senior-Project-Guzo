import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema({
  firstName: { type: String, required: true, trim: true, maxlength: 50 },
  lastName: { type: String, required: true, trim: true, maxlength: 50 },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, "Please enter a valid email"],
  },
  password: { type: String, required: true, minlength: 6, select: false },
  avatar: { type: String, default: null },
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
  role: { type: String, enum: ["user", "guide", "admin"], default: "user" },
  isActive: { type: Boolean, default: true },
  isVerified: { type: Boolean, default: false },
  verificationCode: {type: String},
  emailVerified: { type: Boolean, default: false },
  lastLogin: { type: Date },
  resetPasswordToken: String,
  resetPasswordExpires: Date,
  roleDetails: {
    guide: {
      certifications: [String],
      agencyName: String,
      availability: [Date],
    },
    type: mongoose.Schema.Types.Mixed,
    default: {},
  },
}, { timestamps: true });

// Index for role
userSchema.index({ role: 1 });

// Hash password before saving
userSchema.pre("save", async function(next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Virtual fullName
userSchema.virtual("fullName").get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Transform output
userSchema.methods.toJSON = function() {
  const user = this.toObject();
  delete user.password;
  return user;
};

export default mongoose.model("User", userSchema);