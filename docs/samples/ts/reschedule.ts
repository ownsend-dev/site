import { ownsend } from "./client";
// docs:start
const { data, error } = await ownsend.emails.update({ id: "em_01M9…", scheduledAt: "in 2 hours" });
// docs:end
export { data, error };
