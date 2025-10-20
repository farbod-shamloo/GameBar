import { Schema, model, models } from "mongoose";

const matchQueueSchema = new Schema(
  {
    tournament: {
      type: Schema.Types.ObjectId,
      ref: "Tournament",
      required: true,
    },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    status: { type: String, enum: ["WAITING", "MATCHED"], default: "WAITING" },
    game: { type: Schema.Types.ObjectId, ref: "Game", default: null },
    joinedAt: { type: Date, default: () => Date.now() },
  },
  { timestamps: true }
);

matchQueueSchema.index({ tournament: 1, user: 1 }, { unique: true });

const MatchQueue = models.MatchQueue || model("MatchQueue", matchQueueSchema);

export default MatchQueue;
