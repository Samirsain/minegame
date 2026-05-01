import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IUser extends Document {
  mobile: string
  name: string
  password?: string
  avatar: string
  referralCode: string
  referredBy?: string | null
  referralCount: number          // how many people they referred
  totalReferralEarned: number    // total ₹ earned from referrals
  totalGames: number
  totalWins: number
  winRate: number
  registrationBonus: boolean
  isActive: boolean
  supabaseId?: string
  createdAt: Date
  updatedAt: Date
}

const UserSchema = new Schema<IUser>(
  {
    mobile: {
      type: String,
      required: true,
      unique: true,
      index: true,
      trim: true,
    },
    name: { type: String, required: true, default: 'Player', trim: true },
    password: { type: String },
    avatar: {
      type: String,
      default: '/gaming-avatar-cyberpunk-male.jpg',
    },
    referralCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      index: true,
    },
    referredBy: { type: String, default: null },
    referralCount: { type: Number, default: 0, min: 0 },
    totalReferralEarned: { type: Number, default: 0, min: 0 },
    totalGames: { type: Number, default: 0, min: 0 },
    totalWins: { type: Number, default: 0, min: 0 },
    winRate: { type: Number, default: 0, min: 0, max: 1 },
    registrationBonus: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    supabaseId: { type: String, sparse: true, index: true },
  },
  { timestamps: true }
)

export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>('User', UserSchema)
