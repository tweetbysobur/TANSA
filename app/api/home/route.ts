import { home } from "../../../lib/chat.ts";
import { route } from "../../../lib/http.ts";

export const GET = route((me) => home(me));
