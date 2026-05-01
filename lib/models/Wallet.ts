import mongoose, { Schema, Document, Model } from 'mongoose'

export type TransactionType =
  | 'deposit'
  | 'withdraw'
  | 'bet'
  | 'win'
  | 'referral_bonus'
  | 'registration_bonus'
  | 'refund'

export type TransactionStatus = 'pending' | 'completed' | 'failed'

export interface ITransaction {
  _id?: mongoose.Types.ObjectId
  type: TransactionType
  amount: number
  status: TransactionStatus
  orderId?: string
  game?: string
  utrNumber?: string
  paymentMethod?: 'upi' | 'bank'
  upiId?: string
  accountDetails?: string
  note?: string
  createdAt: Date
}

export interface IWallet extends Document {
  userId: string         // Supabase Auth user.id
  mobile: string
  balance: number
  bonusBalance: number   // Bonus that can only be played with
  totalProfit: number
  totalDeposited: number
  totalWithdrawn: number
  hasDeposited: boolean
  gamePhase: 'winning' | 'losing'
  transactions: ITransaction[]
  createdAt: Date
  updatedAt: Date
}

const TransactionSchema = new Schema<ITransaction>(
  {
    type: {
      type: String,
      enum: [
        'deposit',
        'withdraw',
        'bet',
        'win',
        'referral_bonus',
        'registration_bonus',
        'refund',
      ],
      required: true,
    },
    amount: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed'],
      default: 'completed',
    },
    orderId: String,
    game: String,
    utrNumber: String,
    paymentMethod: { type: String, enum: ['upi', 'bank'] },
    upiId: String,
    accountDetails: String,
    note: String,
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
)

const WalletSchema = new Schema<IWallet>(
  {
    userId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    mobile: { type: String, required: true, index: true },
    balance: { type: Number, default: 0, min: 0 },
    bonusBalance: { type: Number, default: 0, min: 0 },
    totalProfit: { type: Number, default: 0 },
    totalDeposited: { type: Number, default: 0, min: 0 },
    totalWithdrawn: { type: Number, default: 0, min: 0 },
    hasDeposited: { type: Boolean, default: false },
    gamePhase: { type: String, enum: ['winning', 'losing'], default: 'winning' },
    transactions: { type: [TransactionSchema], default: [] },
  },
  { timestamps: true }
)

export const Wallet: Model<IWallet> =
  mongoose.models.Wallet || mongoose.model<IWallet>('Wallet', WalletSchema)
