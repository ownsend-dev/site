// docs:start
import { Ownsend } from "ownsend";

const ownsend = new Ownsend(process.env.OWNSEND_API_KEY, { baseUrl: "https://ownsend.example.com" });

const { data, error } = await ownsend.emails.send({
  from: "Shop <noreply@mail.example.com>",
  to: "ann@example.org",
  subject: "Your receipt",
  text: "Thanks for your order.",
});
if (error) throw new Error(`${error.name}: ${error.message}`);
console.log(data.id);
// docs:end
