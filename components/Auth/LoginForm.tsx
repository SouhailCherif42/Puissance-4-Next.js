"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Button from '../UI/Button';
import Link from "next/link";

export default function LoginForm() {
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError(null); // Effacer les erreurs lors de la saisie
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Erreur lors de la connexion');
        return;
      }

      // Stocker le token si ton app l'utilise en localStorage
      if (data.token) {
        localStorage.setItem('token', data.token);
      }

      setSuccess(true);

      // Redirection après 1 seconde vers le DASHBOARD (Lobby)
      setTimeout(() => {
        router.push('/dashboard');
        router.refresh(); // Important pour mettre à jour les composants serveurs avec le nouveau cookie
      }, 1000);

    } catch (err) {
      setError('Erreur réseau. Veuillez réessayer.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="max-w-md mx-auto p-6 bg-base-200 rounded-lg shadow" onSubmit={handleSubmit}>
      <h2 className="text-xl font-semibold mb-4">Connexion</h2>

      {error && (
        <div className="alert alert-error mb-4">
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="alert alert-success mb-4">
          <span>Connexion réussie! Redirection en cours...</span>
        </div>
      )}

      <input
        name="email"
        value={form.email}
        onChange={handleChange}
        placeholder="Email"
        type="email"
        className="input input-bordered w-full mb-3"
        disabled={loading}
        required
      />
      <input
        name="password"
        value={form.password}
        onChange={handleChange}
        placeholder="Mot de passe"
        type="password"
        className="input input-bordered w-full mb-4"
        disabled={loading}
        required
      />
      <div className="flex justify-end">
        <Button type="submit" disabled={loading}>
          {loading ? 'Connexion en cours...' : 'Se connecter'}
        </Button>
        <Link href="/" className="btn btn-ghost">Accueil</Link>
      </div>
    </form>
  );
}
