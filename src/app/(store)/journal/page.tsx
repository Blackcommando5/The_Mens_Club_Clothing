import { listJournalPostsServer } from "@/lib/server/catalog-server";
import { JournalClient } from "@/components/store/JournalClient";

export const dynamic = "force-dynamic";

export default async function JournalPage() {
  const posts = await listJournalPostsServer();
  return <JournalClient posts={posts} />;
}
