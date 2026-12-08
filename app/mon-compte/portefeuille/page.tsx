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

export default function PortefeuillePage() {
  const router = useRouter();
  const [solde, setSolde] = useState(0);
  const [points, setPoints] = useState(0);
  const [valeur, setValeur] = useState(0);
  const [loading, setLoading] = useState(true);
  const [converting, setConverting] = useState(false);
  const [msg, setMsg] = useState("");

  async function charger() {
    setLoading(true);
    try {
      const res = await fetch(
        "/api/portefeuille?utilisateurId=" + lireUserId()
      );
      if (!res.ok) return;
      const d = await res.json();
      setSolde(Number(d.soldePortefeuille || 0));
      setPoints(Number(d.points || 0));
      setValeur(Number(d.valeurPoints || 0));
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    charger();
  }, []);

  async function convertir() {
    setMsg("");
    if (points <= 0) {
      setMsg("Aucun point à convertir");
      return;
    }
    const ok = window.confirm(
      `Convertir ${points.toLocaleString()} pts en ${valeur.toLocaleString()} FCFA ?\n(100 pts = 50 FCFA)`
    );
    if (!ok) return;

    setConverting(true);
    try {
      const res = await fetch("/api/portefeuille", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          utilisateurId: lireUserId(),
          action: "convertir",
        }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMsg(d.message || "Conversion impossible");
        return;
      }
      setMsg(
        `Conversion réussie : + ${Number(d.gainFcfa || 0).toLocaleString()} FCFA. Points à 0.`
      );
      await charger();
    } catch {
      setMsg("Erreur réseau");
    } finally {
      setConverting(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      <main className="flex-1 max-w-lg mx-auto w-full px-4 py-8">
        <button
          type="button"
          onClick={() => router.push("/mon-compte")}
          className="text-purple-700 text-sm font-medium mb-3"
        >
          ← Mon compte
        </button>
        <h1 className="text-2xl font-bold">Portefeuille</h1>
        <p className="text-sm text-gray-500 mt-1 mb-6">
          Votre argent disponible et vos points ForeignGold
        </p>

        {loading ? (
          <p className="text-gray-500">Chargement...</p>
        ) : (
          <>
            <div className="rounded-2xl p-5 text-white mb-4 bg-gradient-to-r from-purple-600 to-purple-800">
              <p className="text-sm opacity-90">Solde portefeuille</p>
              <p className="text-3xl font-bold mt-1">
                {solde.toLocaleString()} FCFA
              </p>
              <p className="text-xs mt-2 opacity-80">
                Utilisable lors de vos prochaines réservations
              </p>
            </div>

            <div className="rounded-2xl p-5 text-white mb-4 bg-gradient-to-r from-orange-500 to-purple-700">
              <p className="text-sm opacity-90">Points ForeignGold</p>
              <p className="text-3xl font-bold mt-1">
                {points.toLocaleString()} pts
              </p>
              <p className="text-sm mt-2 opacity-90">
                Convertibles en{" "}
                <span className="font-semibold">
                  {valeur.toLocaleString()} FCFA
                </span>
              </p>
            </div>

            <button
              type="button"
              onClick={convertir}
              disabled={converting || points <= 0}
              className="w-full bg-purple-700 text-white font-semibold py-3 rounded-xl disabled:opacity-50 mb-4"
            >
              {converting
                ? "Conversion..."
                : points > 0
                  ? `Convertir ${points.toLocaleString()} pts → ${valeur.toLocaleString()} FCFA`
                  : "Aucun point à convertir"}
            </button>

            {msg && (
              <p className="text-sm text-center text-purple-700 font-medium mb-4">
                {msg}
              </p>
            )}

            <div className="bg-white rounded-2xl border p-4 text-sm text-gray-600 space-y-2">
              <p>
                <strong>Gagner des points :</strong> 0,5 point pour chaque 100
                FCFA réservés.
              </p>
              <p>
                <strong>Convertir :</strong> 100 points = 50 FCFA (1 point =
                0,5 FCFA). Après conversion, les points repassent à 0.
              </p>
              <p>
                <strong>Utiliser le solde :</strong> à la prochaine
                réservation, vous pourrez choisir d’utiliser votre solde ou de
                le garder.
              </p>
            </div>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}