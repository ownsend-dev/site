import { ownsend } from "./client";
import type { InboundSummary } from "ownsend";
declare function loadCursor(): Promise<string | null>;
declare function saveCursor(cursor: string): Promise<void>;
declare function handle(summary: InboundSummary): Promise<void>;
// docs:start
// One page, oldest first, after a cursor.
const { data: page } = await ownsend.inbound.list({ after: "ic_0", limit: 50 });

// Or let the SDK walk the pages. Keep the cursor between runs.
const poll = ownsend.inbound.poll((await loadCursor()) ?? "ic_0");
try {
  for await (const summary of poll) await handle(summary);
} finally {
  await saveCursor(poll.cursor()); // also on error: it points just after the last message handled
}
// docs:end
export { page };
