"use client";

import { useEffect } from "react";

export default function BlogViewTracker({ id }: { id: string }) {
  useEffect(() => {
    if (!id || typeof window === "undefined") return;
    if (localStorage.getItem(`blog_view_${id}`)) return;
    localStorage.setItem(`blog_view_${id}`, "1");
    fetch("/api/blog/view", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    }).catch(() => {});
  }, [id]);

  return null;
}
