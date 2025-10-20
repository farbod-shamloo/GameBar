import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import User from "@/models/User";
import connectDB from "@/utils/connectDB";

export async function checkAdminAuth() {
  try {
    await connectDB();
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return { isAdmin: false, error: "لطفا وارد شوید" };
    }

    const user = await User.findOne({ email: session.user.email });

    if (!user) {
      return { isAdmin: false, error: "کاربر یافت نشد" };
    }

    if (!["ADMIN", "MODERATOR"].includes(user.role)) {
      return { isAdmin: false, error: "شما دسترسی ادمین ندارید" };
    }

    if (user.isActive === false) {
      return { isAdmin: false, error: "حساب کاربری شما غیرفعال است" };
    }

    return { isAdmin: true, user };
  } catch (error) {
    console.error("Admin auth error:", error);
    return { isAdmin: false, error: "خطا در بررسی دسترسی" };
  }
}

export function withAdminAuth(handler) {
  return async (req, res) => {
    const { isAdmin, error } = await checkAdminAuth();

    if (!isAdmin) {
      return res.status(403).json({ error });
    }

    return handler(req, res);
  };
}
