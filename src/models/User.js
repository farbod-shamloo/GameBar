import { Schema, model, models } from "mongoose";

const transactionSchema = new Schema({
  type: { type: String, enum: ["topup", "payment", "refund"], required: true },
  amount: { type: Number, required: true },
  currency: { type: String, default: "IRR" },
  providerId: { type: String }, // برای ذخیره sessionId یا paymentId از درگاه
  createdAt: { type: Date, default: () => Date.now() },
});

const userSchema = new Schema({
  name: { type: String, default: "کاربر" },
  email: { type: String, required: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["USER", "ADMIN", "MODERATOR"], default: "USER" },
  createdAt: { type: Date, default: () => Date.now(), immutable: true },
  level: { type: Number, default: 1 },
  wallet: { type: Number, default: 0 },
  subscription: { type: String, default: "غیر فعال" },
  subscriptionExpiresAt: { type: Date, default: null },
  games: { type: [String], default: [] },
  transactions: { type: [transactionSchema], default: [] }, // تراکنش‌های کیف پول
  isActive: { type: Boolean, default: true }, // وضعیت فعال/غیرفعال کاربر
  lastLogin: { type: Date, default: () => Date.now() }, // آخرین ورود
});

const User = models.User || model("User", userSchema);

export default User;
