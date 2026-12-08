"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import { lireUserId } from "../../lib/auth";

function AvisInner() {
  const router = useRouter();
  const sp = useSearchParams();

  // Lecture DIRECTE de l'URL (pas de useState)
  const type = sp.get("type") || sp.get("typeService") || "";
  const serviceId = Number(sp.get("id") || sp.get("serviceId") || 0);
  const nomService = sp.get("nom") || sp.get("nomService") || "";
  const showForm = type !== "" && serviceId > 0;

  const [note, setNote] = useState(5);
  const [commentaire, setCommentaire] = useState("");
  const [msg, setMsg] = useState("");
  const [ok, setOk] = useState(false);
  const [loading, setLoading] = useState(false);
  const [liste, setListe] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const uid = lireUserId();
        if (!uid) return;
        const res = await fetch("/api/avis?utilisateurId=" + uid);
        const data = await res.json().catch(() => []);
        setListe(Array.isArray(data) ? data : data?.avis || []);
      } catch {
        setListe([]);
      }
    })();
  }, []);

  async function publier(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    setOk(false);
    const uid = lireUserId();
    if (!uid) {
      setMsg("Connectez-vous d'abord.");
      return;
    }
    if (!commentaire.trim()) {
      setMsg("Écrivez un commentaire.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/avis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          utilisateurId: uid,
          typeService: type,
          serviceId,
          nomService: nomService || type,
          note,
          commentaire: commentaire.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMsg(data.message || "Publication impossible");
        return;
      }
      setOk(true);
      setMsg("Avis publié !");
      setCommentaire("");
      const res2 = await fetch("/api/avis?utilisateurId=" + uid);
      const data2 = await res2.json().catch(() => []);
      setListe(Array.isArray(data2) ? data2 : data2?.avis || []);
    } catch {
      setMsg("Erreur réseau");
    } finally {
      setLoading(false);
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

        <h1 className="text-2xl font-bold">Mes commentaires</h1>
        <p className="text-sm text-gray-500 mt-1 mb-4">
          Retrouvez ici les avis que vous avez laissés.
        </p>

        {showForm ? (
          <form
            onSubmit={publier}
            className="bg-white border rounded-2xl p-5 mb-8 space-y-4"
          >
            <p className="font-semibold">
              Laisser un avis — {nomService || type}
            </p>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setNote(n)}
                  className={
                    "text-2xl " +
                    (n <= note ? "text-yellow-400" : "text-gray-300")
                  }
                >
                  ★
                </button>
              ))}
            </div>
            <textarea
              value={commentaire}
              onChange={(e) => setCommentaire(e.target.value)}
              rows={4}
              className="w-full border rounded-xl px-3 py-2 text-sm"
              placeholder="Votre expérience..."
              required
            />
            {msg && (
              <p
                className={
                  "text-sm " + (ok ? "text-green-600" : "text-red-600")
                }
              >
                {msg}
              </p>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-purple-700 text-white font-semibold py-3 rounded-xl"
            >
              {loading ? "Publication..." : "Publier l'avis"}
            </button>
          </form>
        ) : (
          <p className="text-sm text-gray-500 mb-6">
            Pour laisser un avis, ouvrez un service puis cliquez sur Laisser un
            avis.
          </p>
        )}

        <h2 className="font-semibold mb-3">Vos avis</h2>
        {liste.length === 0 ? (
          <div className="bg-white border rounded-2xl p-8 text-center text-gray-500">
            Aucun avis pour le moment
          </div>
        ) : (
          <div className="space-y-3">
            {liste.map((a, i) => (
              <div
                key={a.id || i}
                className="bg-white border rounded-2xl p-4"
              >
                <p className="font-semibold text-sm">
                  {a.nomService || "Service"}
                </p>
                <p className="text-xs text-gray-500">{a.typeService}</p>
                <p className="text-sm mt-1">{a.commentaire}</p>
                <p className="text-yellow-400 text-sm">
                  {"★".repeat(Number(a.note || 0))}
                </p>
              </div>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

export default function AvisPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center">Chargement...</div>}>
      <AvisInner />
    </Suspense>
  );
}