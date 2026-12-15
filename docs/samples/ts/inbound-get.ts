import { ownsend } from "./client";
// docs:start
const { data: message, error } = await ownsend.inbound.get("in_01M97…");
if (error) throw new Error(`${error.name}: ${error.message}`);
console.log(message.from, message.subject, message.text);

// The original message, and an attachment by its position.
const { data: eml } = await ownsend.inbound.raw(message.id);
const { data: file } = await ownsend.inbound.attachment(message.id, 0);
// docs:end
export { eml, file };
