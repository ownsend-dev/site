package samples

import (
	"fmt"
	"log"

	ownsend "github.com/ownsend-dev/ownsend-go"
)

func template() {
	// docs:start
	res, err := client.Emails.Send(ctx, &ownsend.SendEmailRequest{
		To: []string{"ann@example.org"},
		Template: &ownsend.Template{
			ID:        "order-confirmation",
			Variables: map[string]any{"PRODUCT": "Desk lamp", "PRICE": 49},
		},
	}, nil)
	// docs:end
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println(res.ID)
}
