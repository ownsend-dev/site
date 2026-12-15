package samples

import (
	"fmt"
	"log"
)

func get() {
	// docs:start
	email, err := client.Emails.Get(ctx, "em_01M976F6YNPKKBE4TGS9VW0RTG")
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println(email.LastEvent, email.Ownsend.Status)
	for _, r := range email.Ownsend.Recipients {
		fmt.Println(r.Address, r.Status, r.Terminal)
	}
	// docs:end
}
