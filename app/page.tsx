import React from 'react';
import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-6">
      <h1 className="text-3xl font-bold">Puissance 4</h1>
      <div className="flex gap-4">
        <Link href="/auth/login" className="btn btn-primary">Se connecter</Link>
        <Link href="/auth/register" className="btn btn-ghost">S'inscrire</Link>
      </div>
    </main>
  );
}
