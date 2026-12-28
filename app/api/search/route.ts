import { searchMessages } from "../../../lib/chat.ts";
import { route } from "../../../lib/http.ts";

export const GET = route(async (me, request) => searchMessages(me, new URL(request.url).searchParams.get("q") ?? ""));
