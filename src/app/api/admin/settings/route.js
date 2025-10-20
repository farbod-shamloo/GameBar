import { NextResponse } from "next/server";
import { checkAdminAuth } from "src/middleware/adminAuth";
import connectDB from "@/utils/connectDB";
import Setting from "@/models/Setting";

async function getSingletonSetting() {
  await connectDB();
  let doc = await Setting.findOne();
  if (!doc) {
    doc = await Setting.create({});
  }
  return doc;
}

export async function GET() {
  try {
    const { isAdmin, error } = await checkAdminAuth();
    if (!isAdmin) return NextResponse.json({ error }, { status: 403 });

    const doc = await getSingletonSetting();
    return NextResponse.json({ success: true, settings: doc });
  } catch (e) {
    console.error("Admin settings GET error:", e);
    return NextResponse.json(
      { error: "خطا در دریافت تنظیمات" },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    const { isAdmin, error } = await checkAdminAuth();
    if (!isAdmin) return NextResponse.json({ error }, { status: 403 });

    const body = await request.json();
    const doc = await getSingletonSetting();

    const updatable = [
      "siteName",
      "maintenanceMode",
      "registrationOpen",
      "minEntryFee",
      "contactEmail",
      "heroEnabled",
      "bannerText",
    ];
    updatable.forEach((k) => {
      if (k in body) doc[k] = body[k];
    });
    doc.updatedAt = new Date();
    await doc.save();

    return NextResponse.json({ success: true, settings: doc });
  } catch (e) {
    console.error("Admin settings PUT error:", e);
    return NextResponse.json(
      { error: "خطا در بروزرسانی تنظیمات" },
      { status: 500 }
    );
  }
}
