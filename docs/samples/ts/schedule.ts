import { ownsend } from "./client";
// docs:start
const { data, error } = await ownsend.emails.send({
  from: "Shop <noreply@mail.example.com>",
  to: "ann@example.org",
  subject: "Your trial ends tomorrow",
  text: "…",
  scheduledAt: "tomorrow at 9am ET", // or ISO 8601, or a Date
});
// docs:end
export { data, error };
