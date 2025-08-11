import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const { Schema } = mongoose;

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true, index: true, unique: true, sparse: true },
    phone: { type: String, trim: true, index: true, unique: true, sparse: true },
    role: { type: String, enum: ['customer', 'provider', 'admin'], default: 'customer', index: true },
    password: { type: String, minlength: 6, select: false },
    avatarUrl: { type: String },
    aadhaarKycStatus: { type: String, enum: ['none', 'pending', 'verified', 'rejected'], default: 'none' },
  },
  { timestamps: true }
);

userSchema.pre('save', async function handlePasswordHash(next) {
  if (!this.isModified('password') || !this.password) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function comparePassword(candidate) {
  if (!this.password) return false;
  return bcrypt.compare(candidate, this.password);
};

export const User = mongoose.model('User', userSchema);