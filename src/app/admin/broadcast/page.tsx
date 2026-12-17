import { requireUser } from "@/lib/auth";
import { PageTitle } from "@/components/hafsaka/ui";
import { BroadcastForm } from "./BroadcastForm";

export const metadata = { title: "הודעה כללית · הנהלה" };

export default async function Page() {
  await requireUser("admin");
  return (<><PageTitle title="הודעה כללית" sub="ההודעה תופיע במרכז ההתראות כהתראה חשובה" /><BroadcastForm /></>);
}
