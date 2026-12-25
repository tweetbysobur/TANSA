import { getMe, type Me } from "./session.ts";

export class Fail extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/** Wraps a route: requires a signed-in person and turns errors into JSON. */
export function route<C>(run: (me: Me, request: Request, context: C) => Promise<unknown>) {
  return async (request: Request, context: C) => {
    try {
      const me = await getMe();
      if (!me) throw new Fail(401, "Sign in first.");
      const result = await run(me, request, context);
      return result instanceof Response ? result : Response.json(result, { headers: { "cache-control": "no-store" } });
    } catch (error) {
      if (error instanceof Fail) return Response.json({ error: error.message }, { status: error.status });
      console.error(error);
      return Response.json({ error: "Something went wrong. Try again." }, { status: 500 });
    }
  };
}
