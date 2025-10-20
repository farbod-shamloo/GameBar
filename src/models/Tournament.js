import { Schema, model, models } from "mongoose";

const tournamentSchema = new Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  maxParticipants: { type: Number, required: true, default: 32 },
  currentParticipants: { type: Number, default: 0 },
  entryFee: { type: Number, default: 0 }, // هزینه ورود به تورنومنت
  prizePool: { type: Number, default: 0 }, // جایزه کل
  status: {
    type: String,
    enum: ["UPCOMING", "ACTIVE", "FINISHED", "CANCELLED"],
    default: "UPCOMING",
  },
  participants: [
    {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
  ],
  winner: {
    type: Schema.Types.ObjectId,
    ref: "User",
    default: null,
  },
  rounds: [
    {
      roundNumber: { type: Number, required: true },
      matches: [
        {
          player1: { type: Schema.Types.ObjectId, ref: "User" },
          player2: { type: Schema.Types.ObjectId, ref: "User" },
          winner: { type: Schema.Types.ObjectId, ref: "User", default: null },
          status: {
            type: String,
            enum: ["PENDING", "IN_PROGRESS", "COMPLETED"],
            default: "PENDING",
          },
          gameData: { type: Schema.Types.Mixed }, // داده‌های بازی دوز
          createdAt: { type: Date, default: () => Date.now() },
        },
      ],
      isCompleted: { type: Boolean, default: false },
    },
  ],
  createdAt: { type: Date, default: () => Date.now() },
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
});

const Tournament = models.Tournament || model("Tournament", tournamentSchema);

export default Tournament;
