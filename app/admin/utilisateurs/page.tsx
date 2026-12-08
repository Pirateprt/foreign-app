"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import { lireSession, estAdmin } from "../../lib/auth";

type UserRow = {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  role: string;
  telephone?: string | null;
};

export default function AdminUtilisateursPage() {
  const router = useRouter();
  const [users, setUsers] = useState<UserRow[]>([]);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(true);

  async function charger() {
    const session = lireSession();
    if (!session || !estAdmin()) {
      router.replace("/");
      return;
    }
    setLoading(true);
    setMsg("");
    try {
      const res = await fetch(
        "/api/admin/utilisateurs?adminId=" + session.id
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMsg(
          (data.message || "Erreur") +
            (data.detail ? " — " + data.detail : "") +
            " (code " +
            res.status +
            ", adminId=" +
            session.id +
            ")"
        );
        setUsers([]);
        return;
      }
      setUsers(Array.isArray(data) ? data : []);
    } catch (e: any) {
      setMsg("Erreur réseau: " + (e?.message || ""));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    charger();
  }, []);

  async function changerRole(id: number, role: string) {
    const session = lireSession();
    if (!session) return;
    setMsg("");
    try {
      const res = await fetch("/api/admin/utilisateurs", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          adminId: session.id,
          utilisateurId: id,
          role,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMsg(
          (data.message || "Modification refusée") +
            (data.detail ? " — " + data.detail : "")
        );
        return;
      }
      setMsg(`${data.prenom || ""} ${data.nom || ""} → ${data.role}`);
      await charger();
    } catch (e: any) {
      setMsg("Erreur réseau: " + (e?.message || ""));
    }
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
        <h1 className="text-2xl font-bold">Utilisateurs</h1>
        <p className="text-sm text-gray-500 mt-1 mb-6">
          Promouvoir un voyageur en admin ou repasser en voyageur
        </p>

        {msg && (
          <p className="mb-4 text-sm text-purple-700 font-medium break-words">
            {msg}
          </p>
        )}

        {loading ? (
          <p className="text-gray-500">Chargement...</p>
        ) : users.length === 0 ? (
          <p className="text-gray-500">Aucun utilisateur trouvé.</p>
        ) : (
          <div className="space-y-3">
            {users.map((u) => (
              <div
                key={u.id}
                className="bg-white border rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <p className="font-semibold">
                    {u.prenom} {u.nom}
                  </p>
                  <p className="text-sm text-gray-500">{u.email}</p>
                  <p className="text-xs mt-1">
                    Rôle :{" "}
                    <span
                      className={
                        u.role === "admin"
                          ? "text-purple-700 font-semibold"
                          : "text-gray-600"
                      }
                    >
                      {u.role}
                    </span>
                  </p>
                </div>
                <div className="flex gap-2">
                  {u.role !== "admin" ? (
                    <button
                      type="button"
                      onClick={() => changerRole(u.id, "admin")}
                      className="bg-purple-700 text-white text-sm px-3 py-1.5 rounded-full"
                    >
                      Rendre admin
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => changerRole(u.id, "voyageur")}
                      className="border border-gray-300 text-sm px-3 py-1.5 rounded-full"
                    >
                      Retirer admin
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}