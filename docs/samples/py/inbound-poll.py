from client import client
from ownsend import InboundSummary


def load_cursor() -> str | None: ...
def save_cursor(cursor: str) -> None: ...
def handle(summary: InboundSummary) -> None: ...


# docs:start
# One page, oldest first, after a cursor.
page = client.inbound.list(after="ic_0", limit=50)

# Or let the SDK walk the pages. Keep the cursor between runs.
poll = client.inbound.poll(load_cursor() or "ic_0")
try:
    for summary in poll:
        handle(summary)
finally:
    save_cursor(poll.cursor)  # also on error: it points just after the last message handled
# docs:end
