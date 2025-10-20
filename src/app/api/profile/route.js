import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import connectDB from "@/utils/connectDB";
import User from "@/models/User";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const user = await User.findOne({ email: session.user.email }).lean();
    if (!user) {
      return NextResponse.json({ message: "کاربر یافت نشد" }, { status: 404 });
    }

    return NextResponse.json({
      name: user.name,
      email: user.email,
      level: user.level,
      wallet: user.wallet,
      subscription: user.subscription,
      subscriptionExpiresAt: user.subscriptionExpiresAt || null,
      createdAt: user.createdAt,
    });
  } catch (e) {
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { name } = body || {};

    await connectDB();
    const user = await User.findOne({ email: session.user.email });
    if (!user) {
      return NextResponse.json({ message: "کاربر یافت نشد" }, { status: 404 });
    }

    if (typeof name === "string" && name.trim()) {
      user.name = name.trim();
    }
    await user.save();

    return NextResponse.json({ message: "بروزرسانی شد" });
  } catch (e) {
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}
