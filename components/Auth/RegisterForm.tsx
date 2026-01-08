"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Button from '../UI/Button';

export default function RegisterForm() {
  const router = useRouter();
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    username: '',
    email: '',
    password: '',
  });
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
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Erreur lors de l\'inscription');
        return;
      }

      setSuccess(true);
      // Redirection après 2 secondes
      setTimeout(() => {
        router.push('/auth/login');
      }, 2000);
    } catch (err) {
      setError('Erreur réseau. Veuillez réessayer.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="max-w-md mx-auto p-6 bg-base-200 rounded-lg shadow" onSubmit={handleSubmit}>
      <h2 className="text-xl font-semibold mb-4">Créer un compte</h2>

      {error && (
        <div className="alert alert-error mb-4">
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="alert alert-success mb-4">
          <span>Inscription réussie! Redirection vers la connexion...</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
        <input
          name="firstName"
          value={form.firstName}
          onChange={handleChange}
          placeholder="Prénom"
          className="input input-bordered w-full"
          disabled={loading}
          required
        />
        <input
          name="lastName"
          value={form.lastName}
          onChange={handleChange}
          placeholder="Nom"
          className="input input-bordered w-full"
          disabled={loading}
          required
        />
      </div>
      <input
        name="username"
        value={form.username}
        onChange={handleChange}
        placeholder="Nom d'utilisateur"
        className="input input-bordered w-full mb-3"
        disabled={loading}
        required
      />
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
          {loading ? 'Inscription en cours...' : 'S\'inscrire'}
        </Button>
      </div>
    </form>
  );
}
