// components/ui/alos-button.ts
//
// Pill button styles from the Biblioteca / Livestreams / Comunidade mockups.
// Returns a class string, so it works on <button>, <Link> and <a> alike:
//   <Link className={alosButton({ variant: "brown" })} href="…">…</Link>

import { cva, type VariantProps } from "class-variance-authority";

export const alosButton = cva(
  "inline-flex items-center justify-center gap-1.5 whitespace-nowrap font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-dark disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        // "Conversa Inicial", "Entrar no Slack"
        green:
          "border border-alos-green bg-alos-green-light text-alos-green hover:bg-alos-green hover:text-white",
        // "Iniciar Sessão", filter chips
        outline: "border border-primary-dark bg-transparent text-primary-dark hover:bg-cream",
        // "Explorar guias", "Reservar lugar", "Explorar a Alos"
        yellow:
          "border border-alos-brown bg-alos-yellow text-alos-brown hover:bg-alos-brown hover:text-white",
        // "Ler artigo completo", "Registar"
        brown: "bg-alos-brown text-white hover:bg-alos-brown/90",
      },
      size: {
        xs: "h-6 rounded-[7.5px] px-1.5 text-xs",
        sm: "h-9 rounded-xl px-3 text-sm",
        md: "h-11 rounded-xl px-4 text-base",
      },
    },
    defaultVariants: { variant: "outline", size: "sm" },
  }
);

export type AlosButtonVariants = VariantProps<typeof alosButton>;
