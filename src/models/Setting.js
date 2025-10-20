import { Schema, model, models } from "mongoose";

const settingSchema = new Schema(
  {
    siteName: { type: String, default: "دوز آرنا" },
    maintenanceMode: { type: Boolean, default: false },
    registrationOpen: { type: Boolean, default: true },
    minEntryFee: { type: Number, default: 0 },
    contactEmail: { type: String, default: "support@example.com" },
    heroEnabled: { type: Boolean, default: true },
    bannerText: {
      type: String,
      default: "به بزرگ‌ترین تورنومنت دوز خوش آمدید!",
    },
    updatedAt: { type: Date, default: () => Date.now() },
  },
  { timestamps: true }
);

const Setting = models.Setting || model("Setting", settingSchema);

export default Setting;
