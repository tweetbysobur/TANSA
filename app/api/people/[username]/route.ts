import { chatLanguages, findPerson, relation } from "../../../../lib/chat.ts";
import { Fail, route } from "../../../../lib/http.ts";

export const GET = route<{ params: Promise<{ username: string }> }>(async (me, _request, { params }) => {
  const person = await findPerson((await params).username);
  if (!person) throw new Fail(404, "Nobody has that Tansa ID.");
  const { id, ...shown } = person;
  return { ...shown, ...(await chatLanguages(me, person)), relation: id === me.id ? "me" : await relation(me, person) };
});
