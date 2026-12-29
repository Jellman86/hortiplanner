import createClient from "openapi-fetch";
import { currentAcceptLanguage } from "../lib/i18n";
import type { paths } from "./schema";

export const api = createClient<paths>({ baseUrl: "" });

export const sessionEnded = "hortiplanner:session-ended";

// Asking who is signed in or checking team sign-in is expected to fail while signed out, so it isn't a session ending.
const probes = [
  "/api/account/me",
  "/api/bench/people",
  "/api/account/sign-in/team",
];

// Send the active language on every API call, and watch for expired sessions (such as an idle bench station).
api.use({
  onRequest({ request }) {
    if (!request.headers.has("Accept-Language")) {
      request.headers.set("Accept-Language", currentAcceptLanguage());
    }
    return request;
  },
  onResponse({ request, response }) {
    if (
      response.status === 401 &&
      !probes.includes(new URL(request.url).pathname)
    ) {
      window.dispatchEvent(new Event(sessionEnded));
    }
  },
});
