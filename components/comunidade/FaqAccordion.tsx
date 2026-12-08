// components/comunidade/FaqAccordion.tsx
//
// "Perguntas frequentes" from the Comunidade mockup: native <details>
// (works without JavaScript, keyboard accessible), round toggle icons that
// cycle blue, green, brown, yellow.

import { ChevronDown } from "lucide-react";

export interface FaqEntry {
  question: string;
  answer: string;
}

const ICON_COLOURS = ["bg-alos-blue-light", "bg-alos-green-light", "bg-alos-brown", "bg-alos-yellow"];

export default function FaqAccordion({ items }: { items: FaqEntry[] }) {
  return (
    <div className="divide-y divide-border">
      {items.map((item, i) => (
        <details key={item.question} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-base text-primary-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-dark md:text-lg [&::-webkit-details-marker]:hidden">
            {item.question}
            <span
              aria-hidden="true"
              className={`flex size-8 shrink-0 items-center justify-center rounded-full text-white transition-transform group-open:rotate-180 motion-reduce:transition-none ${
                ICON_COLOURS[i % ICON_COLOURS.length]
              }`}
            >
              <ChevronDown className="size-4" strokeWidth={2.5} />
            </span>
          </summary>
          <div className="pb-6 pr-12 text-base leading-relaxed text-primary-dark/70">
            {item.answer || <em className="text-primary-dark/60">Resposta por definir.</em>}
          </div>
        </details>
      ))}
    </div>
  );
}
