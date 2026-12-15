import { ownsend } from "./client";
// docs:start
const { data: email, error } = await ownsend.emails.get("em_01M976F6YNPKKBE4TGS9VW0RTG");
if (error) throw new Error(`${error.name}: ${error.message}`);
console.log(email.last_event, email.ownsend.status);
for (const r of email.ownsend.recipients) console.log(r.address, r.status, r.terminal);
// docs:end
