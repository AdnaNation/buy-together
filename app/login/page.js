import AuthForm from "@/components/auth-form";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";

export const metadata = { title: "Log in | Buy Together" };

export default async function LoginPage() {
  const session = await getSession();
  if (session) redirect("/dashboard");
  return <AuthForm mode="login" />;
}
