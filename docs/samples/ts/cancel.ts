import { ownsend } from "./client";
// docs:start
const { data, error } = await ownsend.emails.cancel("em_01M9…");
// docs:end
export { data, error };
