"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Header from "../components/Header";
import Footer from "../components/Footer";

function lireUserId(): number | null {
  if (typeof window === "undefined") return null;
  try {
    const keys = [
      "utilisateurId",
      "userId",
      "uid",
      "idUtilisateur",
      "user",
      "utilisateur",
    ];
    for (const k of keys) {
      const raw = localStorage.getItem(k);
      if (!raw) continue;
      try {
        const parsed = JSON.parse(raw);
        const id = Number(parsed?.id ?? parsed?.idUtilisateur ?? parsed);
        if (id) return id;
      } catch {
        const id = Number(raw);
        if (id) return id;
      }
    }
    const m = document.cookie.match(/(?:utilisateurId|userId|uid)=(\d+)/);
    if (m) return Number(m[1]);
  } catch {
    /* ignore */
  }
  return null;
}

export default function FavorisPage() {
  const router = useRouter();
  const [liste, setListe] = useState<any[]>([]);
  const [userId, setUserId] = useState<number | null>(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  async function charger() {
    setChargement(true);
    setErreur("");
    try {
      const uid = lireUserId() || 6;
      setUserId(uid);

      const res = await fetch("/api/favoris?utilisateurId=" + uid, {
        credentials: "include",
      });
      if (!res.ok) {
        setListe([]);
        setErreur("Impossible de charger les favoris");
        return;
      }
      const data = await res.json();
      const arr = Array.isArray(data)
        ? data
        : data?.favoris || data?.data || [];
      setListe(arr);
    } catch {
      setListe([]);
      setErreur("Erreur réseau");
    } finally {
      setChargement(false);
    }
  }

  useEffect(() => {
    charger();
  }, []);

  async function retirer(id: number) {
    if (!userId) return;
    try {
      const res = await fetch(
        "/api/favoris?id=" + id + "&utilisateurId=" + userId,
        { method: "DELETE", credentials: "include" }
      );
      if (res.ok) {
        setListe((prev) => prev.filter((f) => f.id !== id));
      }
    } catch {
      /* ignore */
    }
  }

  function label(f: any) {
    return (
      f.nomService || f.nom || f.titre || "Service #" + (f.idService || f.id)
    );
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
        <h1 className="text-2xl font-bold text-gray-900">Mes favoris</h1>
        <p className="text-sm text-gray-500 mt-1 mb-6">
          Vos services enregistrés
        </p>

        {chargement ? (
          <p className="text-center text-gray-500 py-12">Chargement...</p>
        ) : erreur ? (
          <div className="bg-white rounded-2xl border p-8 text-center">
            <p className="text-red-600 text-sm">{erreur}</p>
            <button
              type="button"
              onClick={charger}
              className="mt-3 text-purple-700 text-sm font-medium"
            >
              Réessayer
            </button>
          </div>
        ) : liste.length === 0 ? (
          <div className="bg-white rounded-2xl border p-10 text-center">
            <p className="text-4xl mb-2">♡</p>
            <p className="font-semibold">Aucun favori</p>
          </div>
        ) : (
          <div className="space-y-3">
            {liste.map((f) => (
              <div
                key={f.id}
                className="bg-white rounded-2xl border p-4 shadow-sm flex justify-between items-start gap-3"
              >
                <div>
                  <p className="font-bold">{label(f)}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {f.typeService || ""}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => retirer(f.id)}
                  className="text-red-500 text-sm font-medium shrink-0"
                >
                  Retirer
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