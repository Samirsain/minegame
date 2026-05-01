import mongoose, { Schema, Document, Model } from 'mongoose'

export type OrderStatus = 'created' | 'pending' | 'completed' | 'failed' | 'expired'

export interface IOrder extends Document {
  orderId: string          // ORD_timestamp_random (our ID)
  userId?: string          // Supabase Auth user.id (if known at creation)
  mobile?: string
  amount: number
  currency: string
  status: OrderStatus
  payUrl?: string          // LG Pay redirect URL returned by create-order
  lgTradeNo?: string       // LG Pay's internal trade number (from webhook)
  lgStatus?: string        // LG Pay status code (from webhook)
  webhookPayload?: Record<string, any>
  webhookReceivedAt?: Date
  creditedToWallet: boolean
  clientIp?: string
  returnUrl?: string
  createdAt: Date
  updatedAt: Date
}

const OrderSchema = new Schema<IOrder>(
  {
    orderId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    userId: { type: String, index: true, sparse: true },
    mobile: { type: String, index: true, sparse: true },
    amount: { type: Number, required: true, min: 100 },
    currency: { type: String, default: 'INR' },
    status: {
      type: String,
      enum: ['created', 'pending', 'completed', 'failed', 'expired'],
      default: 'created',
      index: true,
    },
    payUrl: String,
    lgTradeNo: String,
    lgStatus: String,
    webhookPayload: { type: Schema.Types.Mixed },
    webhookReceivedAt: Date,
    creditedToWallet: { type: Boolean, default: false },
    clientIp: String,
    returnUrl: String,
  },
  { timestamps: true }
)

export const Order: Model<IOrder> =
  mongoose.models.Order || mongoose.model<IOrder>('Order', OrderSchema)
