package samples

import (
	"io"
	"log"
	"net/http"
	"os"

	"github.com/ownsend-dev/ownsend-go/webhook"
)

func webhookVerify() {
	// docs:start
	// import "github.com/ownsend-dev/ownsend-go/webhook"

	http.HandleFunc("/webhooks/ownsend", func(w http.ResponseWriter, r *http.Request) {
		body, err := io.ReadAll(io.LimitReader(r.Body, 1<<20)) // the raw body, before parsing
		if err != nil {
			http.Error(w, "read error", http.StatusBadRequest)
			return
		}
		ev, err := webhook.Verify(body, r.Header.Get(webhook.SignatureHeader), os.Getenv("OWNSEND_WEBHOOK_SECRET"))
		if err != nil {
			http.Error(w, "bad signature", http.StatusUnauthorized)
			return
		}
		if ev.Type == "email.bounced" {
			d, _ := ev.EmailData()
			log.Printf("%s bounced: %s", d.Recipient.Address, d.Recipient.Reason)
		}
		w.WriteHeader(http.StatusNoContent) // any 2xx within 10 seconds
	})
	// docs:end
}
