import type { Metadata } from "next";
import { LoginForm } from "./LoginForm";
import { isDemo } from "@/lib/demo";

export const metadata: Metadata = { title: "Admin sign in", robots: { index: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-[linear-gradient(180deg,#1E1B3A_0%,#7B3F5E_45%,#E9875B_80%,#F6C27A_100%)] lg:block">
        <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-[#4A2F45]" />
        <div className="absolute bottom-[33%] right-[18%] h-[60%] w-48 border-t-4 border-gold bg-[#141317]" />
        <p className="absolute left-12 top-12 font-serif text-4xl">Solenne<span className="text-gold">.</span></p>
      </div>
      <div className="flex items-center justify-center p-8">
        <div className="flex w-full max-w-sm flex-col gap-8">
          <div className="flex flex-col gap-3">
            <p className="eyebrow">Admin</p>
            <h1 className="font-serif text-6xl leading-none">Sign in</h1>
            <p className="text-sm text-muted">Manage projects, homes, photos, films and leads.</p>
          </div>
          {isDemo && (
            <p role="note" className="rounded-xl border border-gold/40 bg-gold/10 p-4 text-sm leading-relaxed text-bone">
              <strong className="text-gold">Demo mode.</strong> The website is running on built-in sample data. To sign in and manage content, connect a PostgreSQL database (see README).
            </p>
          )}
          <LoginForm next={next} />
        </div>
      </div>
    </main>
  );
}
