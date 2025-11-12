"use client";

import { useSession, signIn, signOut } from "next-auth/react";

export default function AppBar() {
  const { data: session, status } = useSession();

  return (
    <header className="flex items-center justify-between px-6 py-3 bg-black text-green-400 font-mono border-b border-green-500">
      <h1 className="text-xl font-bold tracking-wide">For Testing Purpose 🔐</h1>

      {status === "loading" ? (
        <span className="animate-pulse">Loading...</span>
      ) : session ? (
        <div className="flex items-center space-x-3">
          <span className="text-sm">Hi, {session.user?.name || "User"}</span>
          <button
            onClick={() => signOut()}
            className="border border-green-400 px-3 py-1 rounded hover:bg-green-500 hover:text-black transition"
          >
            Sign out
          </button>
        </div>
      ) : (
        <button
          onClick={() => signIn("Google")}
          className="border border-green-400 px-3 py-1 rounded hover:bg-green-500 hover:text-black transition"
        >
          Sign in
        </button>
      )}
    </header>
  );
}
