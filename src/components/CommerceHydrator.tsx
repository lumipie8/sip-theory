"use client";

import { useEffect } from "react";
import { useCommerceStore } from "@/store/useCommerceStore";

export default function CommerceHydrator() {
  const hydrate = useCommerceStore((state) => state.hydrate);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  return null;
}
