"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import { estAdmin, lireUserId } from "../../lib/auth";

export default function AdminVoiturePage() {
  const router = useRouter();
  const [ok, setOk] = useState(false);
  const [liste, setListe] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [form, setForm] = useState({
    nom: "",
    marque: "",
    ville: "",
    prix: "",
    imageUrl: "",
    categorie: "citadine",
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
      const res = await fetch("/api/voitures");
      const data = await res.json();
      setListe(Array.isArray(data) ? data : data?.voitures || []);
    } catch {
      setListe([]);
    }
  }

  async function ajouter(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    try {
      const res = await fetch("/api/voitures", {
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
      setMsg("Voiture ajoutée");
      setForm({
        nom: "",
        marque: "",
        ville: "",
        prix: "",
        imageUrl: "",
        categorie: "citadine",
      });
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
        <h1 className="text-2xl font-bold mb-6">Admin — Voitures</h1>

        <form
          onSubmit={ajouter}
          className="bg-white border rounded-2xl p-5 space-y-3 mb-8"
        >
          <p className="font-semibold">Ajouter une voiture</p>
          <input
            placeholder="Nom (ex. Toyota Corolla)"
            value={form.nom}
            onChange={(e) => setForm({ ...form, nom: e.target.value })}
            className="w-full border rounded-xl px-3 py-2 text-sm"
            required
          />
          <input
            placeholder="Marque"
            value={form.marque}
            onChange={(e) => setForm({ ...form, marque: e.target.value })}
            className="w-full border rounded-xl px-3 py-2 text-sm"
          />
          <input
            placeholder="Ville"
            value={form.ville}
            onChange={(e) => setForm({ ...form, ville: e.target.value })}
            className="w-full border rounded-xl px-3 py-2 text-sm"
            required
          />
          <input
            placeholder="Prix / jour (FCFA)"
            type="number"
            value={form.prix}
            onChange={(e) => setForm({ ...form, prix: e.target.value })}
            className="w-full border rounded-xl px-3 py-2 text-sm"
            required
          />
          <input
            placeholder="Catégorie (citadine, SUV, luxe...)"
            value={form.categorie}
            onChange={(e) => setForm({ ...form, categorie: e.target.value })}
            className="w-full border rounded-xl px-3 py-2 text-sm"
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

        <h2 className="font-semibold mb-3">Liste ({liste.length})</h2>
        <div className="space-y-2">
          {liste.map((v) => (
            <div
              key={v.id}
              className="bg-white border rounded-xl px-4 py-3 text-sm"
            >
              <strong>{v.nom || v.marque}</strong> — {v.ville} —{" "}
              {Number(v.prix || 0).toLocaleString()} FCFA
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}