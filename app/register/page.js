import AuthForm from "@/components/auth-form";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";

export const metadata = { title: "Create account | Buy Together" };

export default async function RegisterPage() {
  const session = await getSession();
  if (session) redirect("/dashboard");
  return <AuthForm mode="register" />;
}
