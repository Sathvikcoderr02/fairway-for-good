"use client";

export function LogoutButton() {
  async function onLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/";
  }

  return (
    <button onClick={onLogout} className="rounded-lg border border-zinc-700 px-3 py-2 text-sm">
      Logout
    </button>
  );
}
