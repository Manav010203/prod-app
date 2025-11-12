"use client";

import { signIn, signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function LandingPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  // Redirect user automatically if role is set
  useEffect(() => {
    if (status === "loading") return;

    if (session?.user) {
      if (!session.user.role) {
        router.push("/select-role"); // first-time login → select role
      } else {
        router.push(
          session.user.role === "doctor" ? "/dashboard/doctor" : "/dashboard/patient"
        ); // role exists → dashboard
      }
    }
  }, [session, status, router]);

  const login = () => signIn("google"); 
  const logout = () => signOut({ callbackUrl: "/" });

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <header className="flex justify-between items-center px-8 py-4 border-b bg-white shadow">
        <h1 className="text-2xl font-bold">MediConnect</h1>

        {session ? (
          <button
            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
            onClick={logout}
          >
            Logout
          </button>
        ) : (
          <button
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            onClick={login}
          >
            Sign In with Google
          </button>
        )}
      </header>

      <main className="flex flex-col items-center justify-center flex-1 px-4 text-center">
        <h2 className="text-4xl font-bold mb-2">Book Appointments Seamlessly</h2>
        <p className="text-gray-500 mb-6">
          Connecting patients and doctors smartly.
        </p>

        {!session && (
          <button
            className="px-6 py-3 bg-blue-600 text-white rounded-lg text-lg hover:bg-blue-700"
            onClick={login}
          >
            Get Started
          </button>
        )}
      </main>
    </div>
  );
}
