export type SessionUser = {
    id: number;
    role: string;
    prenom?: string;
    nom?: string;
    email?: string;
  };
  
  export function lireSession(): SessionUser | null {
    if (typeof window === "undefined") return null;
    try {
      const keys = ["utilisateur", "user", "session"];
      for (const k of keys) {
        const raw = localStorage.getItem(k);
        if (!raw) continue;
        try {
          const p = JSON.parse(raw);
          const id = Number(p?.id ?? p?.idUtilisateur ?? 0);
          if (!id) continue;
          return {
            id,
            role: String(p?.role || "voyageur").toLowerCase(),
            prenom: p?.prenom,
            nom: p?.nom,
            email: p?.email,
          };
        } catch {
          /* ignore */
        }
      }
      const id = Number(
        localStorage.getItem("utilisateurId") ||
          localStorage.getItem("userId") ||
          0
      );
      const role = String(localStorage.getItem("role") || "voyageur").toLowerCase();
      if (id) return { id, role };
    } catch {
      /* ignore */
    }
    return null;
  }
  
  export function estAdmin(): boolean {
    const s = lireSession();
    return s?.role === "admin";
  }
  
  export function lireUserId(): number {
    return lireSession()?.id || 6;
  }