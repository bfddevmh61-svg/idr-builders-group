"use client";

import { useEffect } from "react";

/** Marks [data-reveal] elements once they scroll into view, including ones added by navigation. */
export function RevealObserver() {
  useEffect(() => {
    const visible = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute("data-revealed", "");
          visible.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.05 },
    );
    const watch = (root: ParentNode) =>
      root.querySelectorAll("[data-reveal]:not([data-revealed])").forEach((element) => visible.observe(element));

    watch(document);
    const added = new MutationObserver((changes) => {
      for (const change of changes) change.addedNodes.forEach((node) => node instanceof HTMLElement && watch(node.parentElement ?? node));
    });
    added.observe(document.body, { childList: true, subtree: true });
    return () => {
      visible.disconnect();
      added.disconnect();
    };
  }, []);
  return null;
}
