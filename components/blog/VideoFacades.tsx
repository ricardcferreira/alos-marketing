"use client";

// components/blog/VideoFacades.tsx
//
// Video covers in articles. The YouTube player loads behind our own cover
// image; the cover lets clicks pass through to the player, so one click
// plays. When the player takes focus (playback started), the cover and the
// play button fade out.

import { useEffect } from "react";

export default function VideoFacades() {
  useEffect(() => {
    function onBlur() {
      // Clicking into an iframe blurs the window; the iframe is then active.
      window.setTimeout(() => {
        const active = document.activeElement;
        if (active instanceof HTMLIFrameElement) {
          active.closest(".video-frame")?.classList.add("is-playing");
        }
      }, 0);
    }
    window.addEventListener("blur", onBlur);
    return () => window.removeEventListener("blur", onBlur);
  }, []);

  return null;
}