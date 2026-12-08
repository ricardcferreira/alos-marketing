// components/biblioteca/BlogHero.tsx

import Image from "next/image";

export default function BlogHero() {
  return (
    <section className="mx-auto max-w-6xl px-6">
      <div className="relative overflow-hidden rounded-[28px] px-6 py-24 text-center md:py-32">
        {/* Swap for the texture that matches the mockup best. */}
        <Image
          src="/landscape/biblioteca-alos-bg.webp"
          alt=""
          fill
          priority
          sizes="(min-width: 1152px) 1104px, 100vw"
          className="object-cover"
        />
        <div className="relative">
          <span className="inline-block rounded-full border border-alos-green bg-alos-green-light px-3 py-1 text-sm font-semibold text-alos-green">
            Biblioteca Alos
          </span>
          <h1 className="mt-5 font-serif text-5xl leading-none tracking-tight text-primary-dark md:text-7xl">
            Guias práticos do PCN
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-primary-dark md:text-lg">
            Aceda aos melhores recursos da nossa comunidade para criar fluxos clínicos mais rápidos
            e estruturados na Alos.
          </p>
        </div>
      </div>
    </section>
  );
}
