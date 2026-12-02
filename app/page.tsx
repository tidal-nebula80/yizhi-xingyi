import PairHouse from "@/components/PairHouse";
import { cookies } from "next/headers";
import { houses,member,memberCookie } from "@/lib/shared-house-server";
import { legacyStorageOwner } from "@/lib/house-auth";

export default async function Home() {
  const owner = await legacyStorageOwner();
  const who=member((await cookies()).get(memberCookie)?.value);
  const email=who?houses().prepare("SELECT email FROM pair_emails WHERE room=? AND slot=?").get(who.id,who.owner?0:1)?.email:"";
  return <PairHouse boundEmail={String(email||"")} key={who?.id||owner} storageOwner={owner} room={who?.id||""} owner={!!who?.owner}/>;
}
