import { z } from "zod";

const optionalText = (max: number) =>
  z.string().trim().max(max, "This is too long.").transform((value) => value || null);

export const enquirySchema = z.object({
  name: z.string().trim().min(1, "Please enter your name.").max(100, "This is too long."),
  email: z.email("Please enter a valid email address.").max(200, "This is too long."),
  phone: optionalText(30),
  message: z.string().trim().min(1, "Please write a message.").max(4000, "Please keep the message under 4000 characters."),
  sourcePage: z.string().regex(/^\/[a-z0-9/-]{0,200}$/).catch("/"),
});
