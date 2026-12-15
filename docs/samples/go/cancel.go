package samples

import "log"

func cancel() {
	// docs:start
	_, err := client.Emails.Cancel(ctx, "em_01M9…")
	// docs:end
	if err != nil {
		log.Fatal(err)
	}
}
