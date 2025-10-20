import connectDB from "@/utils/connectDB";
import User from "@/models/User";

export async function POST(req) {
  try {
    await connectDB();
    const { email, amount } = await req.json();

    if (!email || !amount) {
      return new Response(
        JSON.stringify({ error: "اطلاعات ناقص است" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const user = await User.findOne({ email });
    if (!user) {
      return new Response(
        JSON.stringify({ error: "کاربر یافت نشد" }),
        { status: 404, headers: { "Content-Type": "application/json" } }
      );
    }

    // ✅ شارژ کیف پول
    user.wallet += Number(amount);

    // ✅ ثبت تراکنش به صورت شیء
    const newTx = {
      type: "topup",
      amount: Number(amount),
      currency: "IRR",
      createdAt: new Date()
    };

    if (!user.transactions) user.transactions = [];
    user.transactions.unshift(newTx); // تراکنش جدید بالای لیست

    await user.save();

    return new Response(
      JSON.stringify({ wallet: user.wallet, transactions: user.transactions }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error(err);
    return new Response(
      JSON.stringify({ error: "خطا در سرور" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
