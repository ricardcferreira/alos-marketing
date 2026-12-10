// components/livestreams/SessionThumbnail.tsx
//
// Session thumbnail, used in the hero (size "lg") and in the grid (size "md").
// With a 16:9 "cover" in the session's front matter, the cover is shown as is
// (title and photo are designed into the image). Without one, the thumbnail
// is drawn from session data: gradient, Alos logo, title with its opening
// words in italic, session image.

import Image from "next/image";
import type { LiveSession } from "@/lib/livestreams-shared";

const GRADIENTS = {
  blue: "bg-linear-to-br from-white via-alos-blue-light to-alos-blue",
  green: "bg-linear-to-br from-white via-alos-green-light to-alos-green",
} as const;

const SIZES = {
  md: {
    box: "rounded-xl p-4 md:p-5",
    coverBox: "rounded-xl",
    title: "text-base md:text-lg line-clamp-4",
    photo: "inset-y-4 right-4 w-[42%]",
    sizes: "(min-width: 1024px) 130px, 35vw",
    coverSizes: "(min-width: 1024px) 360px, (min-width: 768px) 45vw, 90vw",
  },
  lg: {
    box: "p-6 md:p-8",
    coverBox: "",
    title: "text-xl md:text-3xl line-clamp-5",
    photo: "inset-y-6 right-6 w-[40%] md:inset-y-8 md:right-8",
    sizes: "(min-width: 1024px) 230px, 40vw",
    coverSizes: "(min-width: 1152px) 540px, (min-width: 768px) 45vw, 90vw",
  },
} as const;

export default function SessionThumbnail({
  session,
  size = "md",
}: {
  session: LiveSession;
  size?: keyof typeof SIZES;
}) {
  const s = SIZES[size];

  if (session.cover) {
    return (
      <div className={`relative aspect-video overflow-hidden bg-cream ${s.coverBox}`}>
        <Image
          src={session.cover}
          // The title is part of the image, so it is also the alt text.
          alt={session.title}
          fill
          priority={size === "lg"}
          sizes={s.coverSizes}
          className="object-cover"
        />
      </div>
    );
  }

  const emphasis = session.titleEmphasis;
  const rest = emphasis ? session.title.slice(emphasis.length) : session.title;

  return (
    <div className={`relative aspect-video overflow-hidden ${s.box} ${GRADIENTS[session.tone]}`}>
      <div className="relative z-10 flex h-full w-[50%] flex-col">
        {/* Width is a share of the text column, so the logo keeps the same
            proportion in the small cards and the hero card. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/logos/alos-logo-parentheses.svg"
          alt=""
          aria-hidden="true"
          className="block h-auto w-[52%] shrink-0"
        />
        <span className={`mt-auto font-serif leading-snug text-primary-dark ${s.title}`}>
          {emphasis && <em>{emphasis}</em>}
          {rest}
        </span>
      </div>
      {session.image && (
        <div className={`absolute overflow-hidden rounded-lg bg-cream ${s.photo}`}>
          <Image src={session.image} alt="" fill sizes={s.sizes} className="object-cover" />
        </div>
      )}
    </div>
  );
}