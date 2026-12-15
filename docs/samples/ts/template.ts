import { ownsend } from "./client";
// docs:start
const { data, error } = await ownsend.emails.send({
  to: ["ann@example.org"],
  template: {
    id: "order-confirmation",
    variables: { PRODUCT: "Desk lamp", PRICE: 49 },
  },
});
// docs:end
export { data, error };
