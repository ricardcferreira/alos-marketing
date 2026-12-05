// components/comunidade/FeatureCard.tsx
//
// Photo card from the Comunidade mockup: image, serif title, text, yellow
// button. Used for "Biblioteca Alos" and "Sessões ao vivo".

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { alosButton } from "@/components/ui/alos-button";

interface FeatureCardProps {
  image: string;
  title: string;
  text: string;
  cta: string;
  href: string;
}

export default function FeatureCard({ image, title, text, cta, href }: FeatureCardProps) {
  return (
    <article className="flex h-full flex-col rounded-2xl bg-cream p-6 md:p-8">
      <div className="relative aspect-[16/9] overflow-hidden rounded-xl bg-white">
        <Image src={image} alt="" fill sizes="(min-width: 768px) 520px, 90vw" className="object-cover" />
      </div>
      <h3 className="mt-8 font-serif text-3xl tracking-tight text-primary-dark md:text-4xl">{title}</h3>
      <p className="mt-3 max-w-md text-base leading-relaxed text-primary-dark md:text-lg">{text}</p>
      <div className="mt-auto pt-8">
        <Link href={href} className={alosButton({ variant: "yellow" })}>
          {cta}
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
    </article>
  );
}
