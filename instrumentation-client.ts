import { initBotId } from "botid/client/core";

// BotID's invisible check on the one public endpoint that spends money.
initBotId({
  protect: [{ path: "/api/ask", method: "POST" }],
});
