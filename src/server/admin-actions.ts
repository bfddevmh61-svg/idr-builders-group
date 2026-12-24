"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db/client";
import { enquiries, enquiryStatus } from "@/db/schema";
import { requireAdmin, signIn, signOut } from "./auth";
import { clientAddress, withinLimit } from "./rate-limit";

const credentials = z.object({ email: z.email().max(200), password: z.string().min(1).max(200) });

export async function login(_previous: string | null, form: FormData): Promise<string | null> {
  const parsed = credentials.safeParse(Object.fromEntries(form));
  if (!parsed.success) return "Enter your email address and password.";
  const { email, password } = parsed.data;

  const allowed =
    (await withinLimit("login-address", await clientAddress(), 10, 15)) &&
    (await withinLimit("login-email", email.toLowerCase(), 50, 15));
  if (!allowed) return "Too many attempts. Please wait 15 minutes and try again.";

  if (!(await signIn(email, password))) return "The email address or password is not correct.";
  redirect("/admin");
}

export async function logout() {
  await signOut();
  redirect("/admin/login");
}

const statusChange = z.object({ id: z.uuid(), status: z.enum(enquiryStatus.enumValues) });

export async function setEnquiryStatus(form: FormData) {
  await requireAdmin();
  const { id, status } = statusChange.parse(Object.fromEntries(form));
  await db.update(enquiries).set({ status }).where(eq(enquiries.id, id));
  revalidatePath("/admin");
}
