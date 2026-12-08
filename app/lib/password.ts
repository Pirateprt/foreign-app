export type RegleMdp = { ok: boolean; label: string };

export function verifierMotDePasse(mdp: string): {
  valide: boolean;
  regles: RegleMdp[];
} {
  const regles: RegleMdp[] = [
    { ok: mdp.length >= 8, label: "Au moins 8 caractères" },
    { ok: /[A-Z]/.test(mdp), label: "Au moins 1 majuscule" },
    { ok: /[a-z]/.test(mdp), label: "Au moins 1 minuscule" },
    { ok: /[0-9]/.test(mdp), label: "Au moins 1 chiffre" },
    {
      ok: /[@$!%*?&#._\-]/.test(mdp),
      label: "Au moins 1 caractère spécial (@$!%*?&#._-)",
    },
  ];
  return { valide: regles.every((r) => r.ok), regles };
}