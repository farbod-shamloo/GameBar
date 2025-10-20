import { NextResponse } from "next/server";
import { checkAdminAuth } from "src/middleware/adminAuth";

export async function GET() {
  try {
    const { isAdmin, error, user } = await checkAdminAuth();

    if (!isAdmin) {
      return NextResponse.json({ isAdmin: false, error }, { status: 403 });
    }

    return NextResponse.json({
      isAdmin: true,
      user: {
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Admin access check error:", error);
    return NextResponse.json({ error: "خطا در بررسی دسترسی" }, { status: 500 });
  }
}
