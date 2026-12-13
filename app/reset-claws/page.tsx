import { resetClaws } from "../actions";

export default async function ResetClaws({ searchParams }: { searchParams: Promise<{ wrong?: string }> }) {
  const wrong = (await searchParams).wrong;
  return (
    <main>
      <h1>Redraw everyone?</h1>
      <form action={resetClaws}>
        <p><input name="secret" type="password" placeholder="admin secret" required /></p>
        <button>Yes</button>
        {wrong && <p>Wrong secret.</p>}
      </form>
    </main>
  );
}
