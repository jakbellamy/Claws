"use client";
import { useActionState } from "react";
import { resetPassword } from "../actions";

export default function ResetForm({ token, name }: { token: string; name: string }) {
  const [msg, action] = useActionState(resetPassword, "");
  return (
    <form action={action}>
      <h2>New password for {name}</h2>
      <input type="hidden" name="token" value={token} />
      <p><input name="password" type="password" placeholder="new password (4+ chars)" required /></p>
      <button>Set password</button>
      {msg && <p>{msg}</p>}
    </form>
  );
}
