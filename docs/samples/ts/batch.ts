import { ownsend } from "./client";
// docs:start
const { data, error } = await ownsend.batch.send([
  { from: "Shop <noreply@mail.example.com>", to: "ann@example.org", subject: "Your receipt", text: "Thanks" },
  { from: "Shop <noreply@mail.example.com>", to: "bo@example.org", subject: "Your receipt", text: "Thanks" },
]);
if (error) throw new Error(`${error.name}: ${error.message}`);
for (const email of data.data) console.log(email.id);
// docs:end
