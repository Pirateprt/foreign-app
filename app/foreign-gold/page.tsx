"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Header from "../components/Header";
import Footer from "../components/Footer";

function lireUserId(): number | null {
  if (typeof window === "undefined") return null;
  try {
    const keys = ["utilisateurId", "userId", "uid", "user", "utilisateur"];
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

export default function ForeignGoldPage() {
  const router = useRouter();
  const [points, setPoints] = useState(0);
  const [niveau, setNiveau] = useState(1);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const uid = lireUserId() || 6;
        const res = await fetch("/api/mon-compte?utilisateurId=" + uid, {
          credentials: "include",
        });
        if (!res.ok) return;
        const data = await res.json();
        setPoints(Number(data.points || 0));
        setNiveau(Number(data.niveau || 1));
      } catch {
        /* ignore */
      } finally {
        setChargement(false);
      }
    })();
  }, []);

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
        <h1 className="text-2xl font-bold text-gray-900">ForeignGold</h1>
        <p className="text-sm text-gray-500 mt-1 mb-6">
          Votre programme de fidélité
        </p>

        <div className="bg-gradient-to-r from-amber-500 to-purple-700 text-white rounded-2xl p-6 shadow-lg mb-6">
          {chargement ? (
            <p>Chargement...</p>
          ) : (
            <>
              <p className="text-sm text-white/80">Niveau {niveau}</p>
              <p className="text-3xl font-bold mt-1">
                {points.toLocaleString()} points
              </p>
            </>
          )}
        </div>

        <div className="bg-white rounded-2xl border p-5 text-sm text-gray-600 space-y-2">
          <p>1 point pour 100 FCFA réservés.</p>
          <p>
            Niveau 1 : 0–1499 · Niveau 2 : 1500–4999 · Niveau 3 : 5000+
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}