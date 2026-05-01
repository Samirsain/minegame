import mongoose, { Schema, Document, Model } from 'mongoose'

export type WithdrawalStatus = 'pending' | 'processing' | 'completed' | 'rejected'

export interface IWithdrawal extends Document {
  userId: string
  mobile: string
  amount: number
  method: 'upi' | 'bank'
  upiId?: string
  accountDetails?: string   // "AccNo|IFSC|AccName" for bank
  status: WithdrawalStatus
  adminNote?: string
  utrNumber?: string
  orderId?: string          // Gateway order_sn
  processedAt?: Date
  processedBy?: string      // admin username
  createdAt: Date
  updatedAt: Date
}

const WithdrawalSchema = new Schema<IWithdrawal>(
  {
    userId: { type: String, required: true, index: true },
    mobile: { type: String, required: true },
    amount: { type: Number, required: true, min: 1 },
    method: { type: String, enum: ['upi', 'bank'], required: true },
    upiId: String,
    accountDetails: String,
    status: {
      type: String,
      enum: ['pending', 'processing', 'completed', 'rejected'],
      default: 'pending',
      index: true,
    },
    adminNote: String,
    utrNumber: String,
    orderId: { type: String, index: true },
    processedAt: Date,
    processedBy: String,
  },
  { timestamps: true }
)

export const Withdrawal: Model<IWithdrawal> =
  mongoose.models.Withdrawal ||
  mongoose.model<IWithdrawal>('Withdrawal', WithdrawalSchema)
