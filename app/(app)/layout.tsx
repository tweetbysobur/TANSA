import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { Shell } from "../../components/shell.tsx";
import { getMe, getSession } from "../../lib/session.ts";

export default async function Layout({ children }: { children: ReactNode }) {
  if (!(await getMe())) redirect((await getSession()) ? "/welcome" : "/");
  return <Shell>{children}</Shell>;
}
