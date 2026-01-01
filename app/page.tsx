"use client";

import { useAuth } from "../contexts/AuthContext";
import { Button } from "../components/ui/Button";
import Link from "next/link";

export default function Home() {
  const { user, logout, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-black border-t-transparent "></div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 p-4">
      <main className="flex w-full max-w-4xl flex-col items-center justify-center gap-8 text-center">
        <h1 className="text-4xl font-bold tracking-tight text-gray-900  sm:text-6xl">
          Api Gateway Microservices
        </h1>

        {user ? (
          <div className="space-y-6">
            <p className="text-xl text-gray-600 ">
              Welcome back, <span className="font-semibold">{user.name}</span>!
            </p>
            <div className="flex justify-center gap-4">
              <Button onClick={logout} variant="outline">
                Sign out
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <p className="text-xl text-gray-600 ">
              Please sign in to continue or create a new account.
            </p>
            <div className="flex justify-center gap-4">
              <Link href="/login">
                <Button>Sign in</Button>
              </Link>
              <Link href="/register">
                <Button variant="outline">Create account</Button>
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
