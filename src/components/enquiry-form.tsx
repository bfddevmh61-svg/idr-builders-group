"use client";

import { Send } from "lucide-react";
import { useActionState, useId } from "react";
import { sendEnquiry, type EnquiryState } from "@/server/enquiry-actions";

type Props = { sourcePage: string; submitLabel: string; successMessage: string };

export function EnquiryForm({ sourcePage, submitLabel, successMessage }: Props) {
  const [state, action, pending] = useActionState<EnquiryState, FormData>(sendEnquiry, { status: "idle" });

  if (state.status === "sent") {
    return <p role="status" className="flex h-full items-center justify-center text-center text-lg font-semibold text-primary">{successMessage}</p>;
  }

  return (
    <form action={action} className="grid gap-4">
      <input type="hidden" name="sourcePage" value={sourcePage} />
      {/* Hidden from people; bots that fill it in are ignored. */}
      <div aria-hidden className="absolute -left-[9999px]"><input name="website" tabIndex={-1} autoComplete="off" /></div>
      <Field name="name" label="Name" autoComplete="name" maxLength={100} required state={state} />
      <Field name="email" label="Email Address" type="email" autoComplete="email" maxLength={200} required state={state} />
      <Field name="phone" label="Phone" type="tel" autoComplete="tel" maxLength={30} state={state} />
      <Field name="message" label="Message" multiline maxLength={4000} required state={state} />
      <button type="submit" disabled={pending} className="flex w-full items-center justify-center gap-2 bg-primary px-7 py-3 text-sm font-semibold text-primary-foreground shadow-primary transition-transform hover:-translate-y-0.5 disabled:opacity-50">
        <Send className="h-4 w-4" aria-hidden />
        {pending ? "Sending…" : submitLabel}
      </button>
      {state.status === "error" && <p role="alert" className="text-sm font-medium text-red-700">{state.message}</p>}
    </form>
  );
}

function Field({ name, label, multiline, state, ...input }: {
  name: "name" | "email" | "phone" | "message";
  label: string;
  multiline?: boolean;
  type?: string;
  autoComplete?: string;
  maxLength: number;
  required?: boolean;
  state: EnquiryState;
}) {
  const id = useId();
  const error = state.status === "error" ? state.errors?.[name] : undefined;
  const props = {
    id,
    name,
    "aria-invalid": Boolean(error),
    "aria-describedby": error ? `${id}-error` : undefined,
    // Keep what was typed when the server sends the form back.
    defaultValue: state.status === "error" ? state.values[name] : "",
    className: "w-full border bg-background px-3.5 py-2.5 text-sm transition-shadow focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15",
    ...input,
  };
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">
        {label}
        {input.required && <span aria-hidden className="ml-0.5 text-red-500">*</span>}
      </label>
      {multiline ? <textarea rows={4} {...props} className={`${props.className} resize-y`} /> : <input {...props} />}
      {error && <p id={`${id}-error`} className="mt-1 text-sm text-red-700">{error}</p>}
    </div>
  );
}
