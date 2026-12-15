import { ownsend } from "./client";
// docs:start
const { data, error } = await ownsend.emails.send(
  {
    from: "Shop <noreply@mail.example.com>",
    to: ["ann@example.org"],
    replyTo: "support@example.com",
    subject: "Your receipt",
    html: "<p>Thanks for your order.</p>",
    text: "Thanks for your order.",
    tags: [{ name: "order", value: "4821" }],
  },
  { idempotencyKey: "order-4821-receipt" },
);
if (error) throw new Error(`${error.name}: ${error.message}`);
console.log(data.id, data.message_id);
// docs:end
