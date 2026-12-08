"use client";

// components/blog/StudyDownload.tsx
//
// "Download PDF" with a lead form, replacing the form on the old
// /resources/research page. The visitor gives first name, last name and
// email; submitStudyLead saves them to Notion and HubSpot (same action as
// before), then the link to the study appears.
//
// Note: the file link is in the page's code, so this asks politely rather
// than locking the PDF away. That was also true of the old page.

import { useState, type FormEvent } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowRight, X } from "lucide-react";
import { submitStudyLead } from "@/app/actions/submitLead";
import { alosButton } from "@/components/ui/alos-button";

const PRIVACY_URL =
  "https://app.notion.com/p/Information-to-be-provided-where-personal-data-are-collected-from-the-data-subject-360f3de0240380b78a43f14dfd82d8b3?source=copy_link";

type Status = "idle" | "sending" | "done" | "error";

const field =
  "h-12 w-full rounded-xl border border-cream bg-white px-4 text-base text-primary-dark focus:border-primary-dark focus:outline-none";

interface StudyDownloadProps {
  label: string;
  href: string;
  studyName: string;
  gateTitle: string;
}

export default function StudyDownload({ label, href, studyName, gateTitle }: StudyDownloadProps) {
  const [status, setStatus] = useState<Status>("idle");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setStatus("sending");
    try {
      const result = await submitStudyLead({
        firstName: String(form.get("firstName") ?? ""),
        lastName: String(form.get("lastName") ?? ""),
        email: String(form.get("email") ?? ""),
        studyName,
      });
      setStatus(result.success ? "done" : "error");
    } catch {
      setStatus("error");
    }
  }

  return (
    <Dialog.Root onOpenChange={(open) => !open && status === "error" && setStatus("idle")}>
      <Dialog.Trigger className={`mt-8 ${alosButton({ variant: "green" })}`}>
        {label}
        <ArrowRight aria-hidden="true" className="size-4" />
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-primary-dark/30" />
        <Dialog.Content className="fixed inset-0 z-50 grid overflow-y-auto bg-cream-light md:grid-cols-2">
          {/* Left: study statement on a green gradient (hidden on phones) */}
          <div className="hidden items-center justify-center bg-linear-to-br from-alos-green via-alos-green-light to-cream-light p-12 md:flex">
            <p className="mt-0 max-w-lg text-center font-serif text-4xl leading-tight text-white lg:text-5xl">
              {gateTitle}
            </p>
          </div>

          {/* Right: form card */}
          <div className="relative flex items-center justify-center p-6 md:p-12">
            <Dialog.Close
              aria-label="Fechar"
              className="absolute right-4 top-4 flex size-9 items-center justify-center rounded-lg bg-white text-primary-dark hover:bg-cream focus-visible:outline-2 focus-visible:outline-primary-dark"
            >
              <X className="size-4" />
            </Dialog.Close>

            <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center md:p-10">
              <span className="inline-block rounded-full bg-alos-green-light px-3 py-1 text-xs font-semibold tracking-widest text-alos-green">
                100% GRATUITO
              </span>

              {status === "done" ? (
                <>
                  <Dialog.Title className="mt-5 font-serif text-3xl tracking-tight text-primary-dark">
                    Obrigado!
                  </Dialog.Title>
                  <Dialog.Description className="mt-3 text-base text-primary-dark/70">
                    O estudo completo está pronto a ler.
                  </Dialog.Description>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`mt-8 w-full ${alosButton({ variant: "green", size: "md" })}`}
                  >
                    Abrir o estudo
                    <ArrowRight aria-hidden="true" className="size-4" />
                  </a>
                </>
              ) : (
                <>
                  <Dialog.Title className="mt-5 font-serif text-3xl tracking-tight text-primary-dark">
                    Obtenha a sua <em>Cópia</em> do estudo.
                  </Dialog.Title>
                  <Dialog.Description className="mt-3 text-base text-primary-dark/70">
                    Preencha os dados abaixo para aceder ao estudo completo instantaneamente.
                  </Dialog.Description>

                  <form onSubmit={onSubmit} className="mt-8 space-y-5 text-left">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="block text-sm font-semibold text-primary-dark">
                        Primeiro nome
                        <input name="firstName" required autoComplete="given-name" className={`mt-2 ${field}`} />
                      </label>
                      <label className="block text-sm font-semibold text-primary-dark">
                        Apelido
                        <input name="lastName" required autoComplete="family-name" className={`mt-2 ${field}`} />
                      </label>
                    </div>
                    <label className="block text-sm font-semibold text-primary-dark">
                      E-mail
                      <input name="email" type="email" required autoComplete="email" className={`mt-2 ${field}`} />
                    </label>

                    <button
                      type="submit"
                      disabled={status === "sending"}
                      className="h-12 w-full rounded-xl bg-alos-green-light text-base font-medium text-alos-green transition-colors hover:bg-alos-green-light/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-dark disabled:opacity-60"
                    >
                      {status === "sending" ? "A enviar…" : "Aceder ao Estudo"}
                    </button>

                    {status === "error" && (
                      <p role="alert" className="mt-0 text-center text-sm text-alos-brown">
                        Não foi possível enviar os seus dados. Tente novamente ou escreva para{" "}
                        <a href="mailto:hello@aloshealth.com" className="underline">
                          hello@aloshealth.com
                        </a>
                        .
                      </p>
                    )}

                    <p className="mt-0 text-center text-xs leading-relaxed text-primary-dark/60">
                      Ao continuar, aceita a nossa{" "}
                      <a href={PRIVACY_URL} target="_blank" rel="noopener noreferrer" className="underline">
                        Política de Privacidade
                      </a>
                      .
                    </p>
                  </form>
                </>
              )}

              <p className="mt-8 text-sm text-primary-dark/60">
                Dúvidas?{" "}
                <a href="mailto:hello@aloshealth.com" className="underline underline-offset-2">
                  Contacte o nosso suporte
                </a>
              </p>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
