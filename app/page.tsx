import { redirect } from "next/navigation";

/** The console has one screen to work on; its layout asks for a session. */
export default function HomePage() {
  redirect("/offers/new");
}
