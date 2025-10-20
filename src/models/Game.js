import { Schema, model, models } from "mongoose";

const gameSchema = new Schema(
  {
    board: { type: [String], default: Array(9).fill("") }, // 9 cells: "X" | "O" | ""
    currentTurn: { type: String, enum: ["X", "O"], default: "X" },
    status: {
      type: String,
      enum: ["WAITING", "IN_PROGRESS", "FINISHED"],
      default: "WAITING",
    },
    winner: { type: String, enum: ["X", "O", "DRAW", ""], default: "" },
    players: [
      {
        user: { type: Schema.Types.ObjectId, ref: "User" },
        symbol: { type: String, enum: ["X", "O"] },
        joinedAt: { type: Date, default: () => Date.now() },
      },
    ],
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    tournament: {
      type: Schema.Types.ObjectId,
      ref: "Tournament",
      default: null,
    },
  },
  { timestamps: true }
);

const Game = models.Game || model("Game", gameSchema);

export default Game;
