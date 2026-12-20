import Link from "next/link";

export default function NotFound() {
  return (
    <main className="container-x flex min-h-screen flex-col items-start justify-center gap-6">
      <p className="eyebrow">404</p>
      <h1 className="display-serif text-[clamp(56px,9vw,120px)]">This door<br /><em className="text-muted">isn&apos;t built yet.</em></h1>
      <Link href="/" className="btn-gold">Back home</Link>
    </main>
  );
}
