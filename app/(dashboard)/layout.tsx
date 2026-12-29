import { redirect } from "next/navigation";

import { getSessionToken } from "@/lib/auth";

/** Nothing under this layout is shown without a session. */
export default async function DashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  if (!(await getSessionToken())) redirect("/login");
  return <>{children}</>;
}
