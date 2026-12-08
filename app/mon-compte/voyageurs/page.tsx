"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Header from "../../components/Header";
import Footer from "../../components/Footer";

function lireUserId(): number {
  if (typeof window === "undefined") return 6;
  try {
    const keys = ["utilisateurId", "userId", "uid", "user", "utilisateur"];
    for (const k of keys) {
      const raw = localStorage.getItem(k);
      if (!raw) continue;
      try {
        const p = JSON.parse(raw);
        const id = Number(p?.id ?? p?.idUtilisateur ?? p);
        if (id) return id;
      } catch {
        const id = Number(raw);
        if (id) return id;
      }
    }
  } catch {
    /* ignore */
  }
  return 6;
}

export default function VoyageursPage() {
  const router = useRouter();
  const [liste, setListe] = useState<any[]>([]);
  const [chargement, setChargement] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [prenom, setPrenom] = useState("");
  const [nom, setNom] = useState("");
  const [genre, setGenre] = useState("");
  const [dateNaissance, setDateNaissance] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  async function charger() {
    setChargement(true);
    try {
      const res = await fetch(
        "/api/voyageurs?utilisateurId=" + lireUserId()
      );
      if (!res.ok) {
        setListe([]);
        return;
      }
      const data = await res.json();
      setListe(Array.isArray(data) ? data : []);
    } catch {
      setListe([]);
    } finally {
      setChargement(false);
    }
  }

  useEffect(() => {
    charger();
  }, []);

  async function enregistrer() {
    setMsg("");
    if (!prenom.trim() || !nom.trim()) {
      setMsg("Prénom et nom obligatoires");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/voyageurs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          utilisateurId: lireUserId(),
          prenom: prenom.trim(),
          nom: nom.trim(),
          genre: genre || null,
          dateNaissance: dateNaissance || null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMsg(data.message || "Erreur lors de l'enregistrement");
        return;
      }
      setPrenom("");
      setNom("");
      setGenre("");
      setDateNaissance("");
      setShowForm(false);
      setMsg("Voyageur enregistré");
      await charger();
    } catch {
      setMsg("Erreur réseau");
    } finally {
      setLoading(false);
    }
  }

  async function supprimer(id: number) {
    await fetch(
      "/api/voyageurs?id=" + id + "&utilisateurId=" + lireUserId(),
      { method: "DELETE" }
    );
    await charger();
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-8">
        <button
          type="button"
          onClick={() => router.push("/mon-compte")}
          className="text-purple-700 text-sm font-medium mb-3"
        >
          ← Mon compte
        </button>
        <div className="flex items-center justify-between gap-3 mb-2">
          <h1 className="text-2xl font-bold">Voyageurs</h1>
          <button
            type="button"
            onClick={() => {
              setShowForm((v) => !v);
              setMsg("");
            }}
            className="bg-purple-700 text-white text-sm font-semibold px-4 py-2 rounded-xl"
          >
            {showForm ? "Fermer" : "+ Ajouter"}
          </button>
        </div>
        <p className="text-sm text-gray-500 mb-6">
          Personnes enregistrées pour vos réservations
        </p>

        {showForm && (
          <div className="bg-white rounded-2xl border p-5 mb-6 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-gray-500">Prénom *</label>
                <input
                  value={prenom}
                  onChange={(e) => setPrenom(e.target.value)}
                  className="w-full border rounded-xl px-3 py-2 text-sm mt-1"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500">Nom *</label>
                <input
                  value={nom}
                  onChange={(e) => setNom(e.target.value)}
                  className="w-full border rounded-xl px-3 py-2 text-sm mt-1"
                />
              </div>
            </div>
            <div>
              <label className="text-xs text-gray-500">Genre</label>
              <select
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                className="w-full border rounded-xl px-3 py-2 text-sm mt-1"
              >
                <option value="">—</option>
                <option value="Homme">Homme</option>
                <option value="Femme">Femme</option>
                <option value="Autre">Autre</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-500">Date de naissance</label>
              <input
                type="date"
                value={dateNaissance}
                onChange={(e) => setDateNaissance(e.target.value)}
                className="w-full border rounded-xl px-3 py-2 text-sm mt-1"
              />
            </div>
            <button
              type="button"
              onClick={enregistrer}
              disabled={loading}
              className="w-full bg-purple-700 text-white font-semibold py-3 rounded-xl disabled:opacity-60"
            >
              {loading ? "Enregistrement..." : "Enregistrer"}
            </button>
            {msg && <p className="text-sm text-gray-600">{msg}</p>}
          </div>
        )}

        {chargement ? (
          <p className="text-center text-gray-500 py-10">Chargement...</p>
        ) : liste.length === 0 ? (
          <div className="bg-white rounded-2xl border p-10 text-center">
            <p className="text-3xl mb-2">👥</p>
            <p className="font-semibold">Aucun voyageur enregistré</p>
            <p className="text-sm text-gray-500 mt-1">
              Cliquez sur + Ajouter
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {liste.map((v) => (
              <div
                key={v.id}
                className="bg-white rounded-2xl border p-4 flex justify-between gap-3"
              >
                <div>
                  <p className="font-bold">
                    {v.prenom} {v.nom}
                  </p>
                  {v.genre && (
                    <p className="text-xs text-gray-500 mt-0.5">{v.genre}</p>
                  )}
                  {v.dateNaissance && (
                    <p className="text-xs text-gray-500">
                      {String(v.dateNaissance).slice(0, 10)}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => supprimer(v.id)}
                  className="text-red-500 text-sm font-medium"
                >
                  Supprimer
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}