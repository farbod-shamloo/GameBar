import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import SignupPage from "@/template/SignupPage";
import React from "react";

async function Signup() {
    const session = await getServerSession(authOptions);
    if(session) redirect("/")
  return (
    <div>
      <SignupPage />
    </div>
  );
}

export default Signup;
