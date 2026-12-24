import { redirect } from "next/navigation";
import { currentAdmin } from "@/server/auth";
import { LoginForm } from "./login-form";

export default async function LoginPage() {
  if (await currentAdmin()) redirect("/admin");
  return (
    <main className="mx-auto max-w-sm px-4 py-24">
      <h1 className="mb-6 text-2xl">IDR Builders admin</h1>
      <LoginForm />
    </main>
  );
}
