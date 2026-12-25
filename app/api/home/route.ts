import { home } from "../../../lib/chat.ts";
import { route } from "../../../lib/http.ts";

export const GET = route(async (me) => ({ me: me.username, ...(await home(me)) }));
