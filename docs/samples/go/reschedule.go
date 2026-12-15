package samples

import "log"

func reschedule() {
	// docs:start
	_, err := client.Emails.Update(ctx, "em_01M9…", "in 2 hours")
	// docs:end
	if err != nil {
		log.Fatal(err)
	}
}
