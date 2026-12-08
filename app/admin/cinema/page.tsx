"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import { estAdmin, lireUserId } from "../../lib/auth";

export default function AdminCinemaPage() {
  const router = useRouter();
  const [ok, setOk] = useState(false);
  const [films, setFilms] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [form, setForm] = useState({
    titre: "",
    salle: "",
    prix: "",
    imageUrl: "",
  });

  useEffect(() => {
    if (!estAdmin()) {
      router.replace("/");
      return;
    }
    setOk(true);
    charger();
  }, [router]);

  async function charger() {
    try {
      const res = await fetch("/api/films");
      const data = await res.json();
      setFilms(Array.isArray(data) ? data : data?.films || []);
    } catch {
      setFilms([]);
    }
  }

  async function ajouter(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    try {
      const res = await fetch("/api/films", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          prix: Number(form.prix) || 0,
          utilisateurId: lireUserId(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMsg(data.message || "Ajout impossible");
        return;
      }
      setMsg("Film ajouté");
      setForm({ titre: "", salle: "", prix: "", imageUrl: "" });
      await charger();
    } catch {
      setMsg("Erreur réseau");
    }
  }

  if (!ok) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500">
        Vérification...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-8">
        <button
          type="button"
          onClick={() => router.push("/admin")}
          className="text-purple-700 text-sm font-medium mb-3"
        >
          ← Admin
        </button>
        <h1 className="text-2xl font-bold mb-6">Admin — Cinéma</h1>

        <form
          onSubmit={ajouter}
          className="bg-white border rounded-2xl p-5 space-y-3 mb-8"
        >
          <p className="font-semibold">Ajouter un film</p>
          <input
            placeholder="Titre du film"
            value={form.titre}
            onChange={(e) => setForm({ ...form, titre: e.target.value })}
            className="w-full border rounded-xl px-3 py-2 text-sm"
            required
          />
          <input
            placeholder="Salle / cinéma"
            value={form.salle}
            onChange={(e) => setForm({ ...form, salle: e.target.value })}
            className="w-full border rounded-xl px-3 py-2 text-sm"
          />
          <input
            placeholder="Prix ticket (FCFA)"
            type="number"
            value={form.prix}
            onChange={(e) => setForm({ ...form, prix: e.target.value })}
            className="w-full border rounded-xl px-3 py-2 text-sm"
            required
          />
          <input
            placeholder="URL image"
            value={form.imageUrl}
            onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
            className="w-full border rounded-xl px-3 py-2 text-sm"
          />
          {msg && <p className="text-sm text-purple-700">{msg}</p>}
          <button
            type="submit"
            className="bg-purple-700 text-white font-semibold px-4 py-2 rounded-xl"
          >
            Ajouter
          </button>
        </form>

        <h2 className="font-semibold mb-3">Films ({films.length})</h2>
        <div className="space-y-2">
          {films.map((f) => (
            <div
              key={f.id}
              className="bg-white border rounded-xl px-4 py-3 text-sm"
            >
              <strong>{f.titre || f.nom}</strong> — {f.salle || ""} —{" "}
              {Number(f.prix || 0).toLocaleString()} FCFA
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}