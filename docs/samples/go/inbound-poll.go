package samples

import (
	"fmt"
	"log"

	ownsend "github.com/ownsend-dev/ownsend-go"
)

func inboundPoll() {
	// docs:start
	// One page, oldest first, after a cursor.
	page, err := client.Inbound.List(ctx, &ownsend.ListInboundParams{After: "ic_0", Limit: 50})
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println(len(page.Data), page.NextAfter)

	// Or let the SDK walk the pages. Keep the cursor between runs.
	next, err := client.Inbound.ListAll(ctx, loadCursor(), 100, func(s ownsend.InboundSummary) error {
		msg, err := client.Inbound.Get(ctx, s.ID)
		if err != nil {
			return err
		}
		return handle(msg)
	})
	saveCursor(next) // also on error: it points just after the last message handled
	if err != nil {
		log.Print(err)
	}
	// docs:end
}
