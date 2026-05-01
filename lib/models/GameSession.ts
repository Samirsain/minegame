import mongoose, { Schema, Document, Model } from 'mongoose'

export type GameType =
  | 'aviator'
  | 'color_prediction'
  | 'ludo_dice'
  | 'mines'
  | 'plinko'

export interface IGameSession extends Document {
  userId: string
  game: GameType
  betAmount: number
  won: boolean
  payout: number
  multiplier: number
  profit: number           // payout - betAmount (negative = loss)
  hitProfitLimit: boolean
  gameData?: Record<string, unknown>  // game-specific (crash point, color result, etc.)
  createdAt: Date
}

const GameSessionSchema = new Schema<IGameSession>(
  {
    userId:          { type: String, required: true, index: true },
    game:            {
      type: String,
      enum: ['aviator', 'color_prediction', 'ludo_dice', 'mines', 'plinko'],
      required: true,
    },
    betAmount:       { type: Number, required: true, min: 0 },
    won:             { type: Boolean, required: true },
    payout:          { type: Number, required: true, min: 0 },
    multiplier:      { type: Number, required: true, min: 0 },
    profit:          { type: Number, required: true },
    hitProfitLimit:  { type: Boolean, default: false },
    gameData:        { type: Schema.Types.Mixed },
  },
  {
    timestamps: true,
    // Only keep createdAt (game sessions don't get updated)
    updatedAt: false,
  }
)

// Index for user history queries sorted by date
GameSessionSchema.index({ userId: 1, createdAt: -1 })

export const GameSession: Model<IGameSession> =
  mongoose.models.GameSession ||
  mongoose.model<IGameSession>('GameSession', GameSessionSchema)
