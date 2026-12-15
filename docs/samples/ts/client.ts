// docs:start
import { Ownsend } from "ownsend";

// Without arguments the client reads OWNSEND_API_KEY and OWNSEND_BASE_URL.
const ownsend = new Ownsend(process.env.OWNSEND_API_KEY, { baseUrl: "https://ownsend.example.com" });
// docs:end
export { ownsend };
