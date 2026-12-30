"use client";
import { useEffect, useState } from "react";

// Mock sign-in: pick one of the seeded users. Switching reloads so lists reflect that user's access.
export default function UserSwitcher() {
  const [users, setUsers] = useState([]);
  const [current, setCurrent] = useState(null);

  useEffect(() => {
    Promise.all([fetch("/api/users").then((r) => r.json()), fetch("/api/session").then((r) => r.json())])
      .then(([u, s]) => { setUsers(u.users); setCurrent(s.user); })
      .catch(() => {});
  }, []);

  async function switchUser(userId) {
    await fetch("/api/session", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ userId }) });
    window.location.href = "/";
  }

  return (
    <label className="switcher">
      Signed in as{" "}
      <select value={current?.id || ""} onChange={(e) => switchUser(e.target.value)} aria-label="Switch user">
        <option value="" disabled>Choose a user…</option>
        {users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
      </select>
    </label>
  );
}
