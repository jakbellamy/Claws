import Link from "next/link";
import { checkResetToken } from "@/lib/reset";
import ResetForm from "./reset-form";

export const dynamic = "force-dynamic";

export default async function ResetPassword({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  const t = (await searchParams).t ?? "";
  const ok = await checkResetToken(t);
  return (
    <main>
      <p><Link href="/">← Everyone</Link></p>
      {ok ? <ResetForm token={t} name={ok.name} /> : <p>This reset link is invalid, expired or already used.</p>}
    </main>
  );
}
