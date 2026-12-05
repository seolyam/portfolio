"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { observeReveals } from "@/lib/reveal";

export function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    return observeReveals(document);
  }, [pathname]);

  return null;
}
