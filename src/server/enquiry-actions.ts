"use server";

import { z } from "zod";
import { db } from "@/db/client";
import { enquiries } from "@/db/schema";
import { enquirySchema } from "@/lib/enquiry";
import { clientAddress, withinLimit } from "./rate-limit";

type Values = Record<"name" | "email" | "phone" | "message", string>;
export type EnquiryState =
  | { status: "idle" | "sent" }
  | { status: "error"; message: string; values: Values; errors?: Partial<Record<keyof Values, string>> };

export async function sendEnquiry(_previous: EnquiryState, form: FormData): Promise<EnquiryState> {
  const field = (name: string) => {
    const value = form.get(name);
    return typeof value === "string" ? value : "";
  };
  // Bots get the normal "sent" answer, so they learn nothing.
  if (field("website")) return { status: "sent" };

  const values: Values = { name: field("name"), email: field("email"), phone: field("phone"), message: field("message") };
  const parsed = enquirySchema.safeParse({ ...values, email: values.email.trim(), sourcePage: field("sourcePage") });
  if (!parsed.success) {
    const { fieldErrors } = z.flattenError(parsed.error);
    const errors = Object.fromEntries(Object.entries(fieldErrors).map(([name, messages]) => [name, messages?.[0]]));
    return { status: "error", message: "Please check the highlighted fields.", values, errors };
  }

  try {
    if (!(await withinLimit("enquiry", await clientAddress(), 5, 60))) {
      return { status: "error", message: "Too many messages from this connection. Please call or WhatsApp us instead.", values };
    }
    await db.insert(enquiries).values(parsed.data);
    return { status: "sent" };
  } catch (error) {
    console.error("Could not save enquiry:", error instanceof Error ? error.message.split("\n")[0] : "unknown error");
    return { status: "error", message: "Sorry, your message could not be sent. Please call or WhatsApp us.", values };
  }
}
