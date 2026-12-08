"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { estAdmin } from "../lib/auth";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [ok, setOk] = useState(false);

  useEffect(() => {
    if (!estAdmin()) {
      router.replace("/");
      return;
    }
    setOk(true);
  }, [router]);

  if (!ok) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500">
        Vérification des droits admin...
      </div>
    );
  }

  return <>{children}</>;
}