import { home, myLanguages } from "../../../lib/chat.ts";
import { route } from "../../../lib/http.ts";

export const GET = route(async (me) => ({ me: me.username, languages: await myLanguages(me), ...(await home(me)) }));
