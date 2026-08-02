import { createClient } from "@/lib/supabase/server";
import { TopNav } from "@/components/nav/TopNav";
import { MobileTabs } from "@/components/nav/MobileTabs";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let session: { points: number; email: string } | null = null;
  if (user) {
    const { data: profile } = await supabase.from("profiles").select("points").eq("id", user.id).single();
    session = { points: profile?.points ?? 0, email: user.email ?? "" };
  }

  return (
    <div className="flex min-h-screen flex-col">
      <TopNav session={session} />
      <main className="flex-1">{children}</main>
      <MobileTabs />
    </div>
  );
}
