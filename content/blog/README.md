# Biblioteca Alos — how to publish an article

Articles live in `content/blog/alosbooks/`, one Markdown file per article.
The file name is the URL: `exemplo-de-guia.md` → `www.aloshealth.com/blog/alosbooks/exemplo-de-guia`.

## Publishing with Claude

1. Ask Claude for a new article file, giving it the final text, author, category and date.
2. Paste the file into `content/blog/alosbooks/` in VS Code.
3. Keep `draft: true` until the text is approved. Drafts show locally and on the staging branch only.
4. Run `npm run build` locally. A wrong value in the front matter stops the build with a message naming the file and field.
5. Set `draft: false`, commit and merge to `main`. Amplify deploys it.

## Front matter

```yaml
---
title: "Título do artigo"                 # required
description: "Uma ou duas frases."       # required: card, search and SEO
category: "Fluxo de Trabalho"            # required: "Fluxo de Trabalho" | "Explorar"
pcnStages: ["Avaliação", "Diagnóstico"]  # Avaliação | Diagnóstico | Intervenção | Monitorização
interestAreas: ["Oncologia"]             # Internamento | Gastroenterologia | Pediatria | Nefrologia | Oncologia | Síndrome Metabólica | Desporto
useCases: []                             # free text until the list is agreed
author: "francisco-ribeiro"              # a key from content/blog/authors.json
date: "2026-11-25"                       # required, YYYY-MM-DD
updated: "2026-12-10"                    # optional
image: "/caminho/para/imagem.webp"       # card thumbnail, in /public
imageAlt: ""                             # leave empty if the image is decorative
imageFit: "cover"                        # "cover" (fills) or "contain" (diagrams)
readTime: 6                              # optional: minutes; otherwise counted from the text
next: "slug-do-proximo-artigo"           # optional: "Próximo Artigo" card
order: 1                                 # tie-breaker when two articles share a date
draft: false
---
```

Allowed values are defined in `lib/blog-shared.ts`. Rastreio is not a PCN stage and is rejected.

Also optional: `heroImage` (large image in the article header; falls back to `image`).

## Body

Plain Markdown, plus the HTML blocks below. `exemplo-blocos-de-conteudo.md` (a draft) shows every block on one page.

Rules for HTML blocks: no blank lines inside a block, and Markdown is not read inside them (write `<strong>`, not `**`).

| Block | Write |
| --- | --- |
| Section tag (starts a section, numbered automatically, feeds the Índice) | `<p class="section-tag">O peso invisível das ferramentas genéricas</p>` then a `## Heading` |
| Heading with italic | `## Presos ao *peso invisível* de ferramentas genéricas.` |
| Stat cards | `<div class="stat-grid"><div class="stat"><strong>52,3%</strong><span>caption</span></div></div>` — add `stat--blue` for the blue version |
| Source note | `<p class="source-note">Fonte: …</p>` |
| Video | `<figure class="video"><iframe src="https://www.youtube-nocookie.com/embed/ID" title="…" loading="lazy" allowfullscreen></iframe><figcaption>…</figcaption></figure>` |
| Image with caption | `<figure><img src="/…" alt="…"><figcaption>…</figcaption></figure>` |
| Numbered steps | `<ol class="steps"><li><h3>Recolher</h3><p>…</p></li>…</ol>` |
| Icon features | `<ul class="features"><li><img src="/blog/icons/registos.svg" alt=""><h3>…</h3><p>…</p></li>…</ul>` |
| Button | `<p><a class="cta" href="…">Explorar a Alos →</a></p>` |
| FAQ (also sent to Google as FAQ data) | `<div class="faq"><details><summary>Pergunta?</summary><p>Resposta.</p></details>…</div>` |

Articles without section tags still get an Índice, built from their `##` headings.

## FAQ and download button (front matter)

The FAQ is shown full-width below the article (not in the Índice) and sent to Google as FAQ data. Write it in the front matter, not in the body:

```yaml
faq:
  - question: "Pergunta?"
    answer: "Resposta."
  - question: "Outra pergunta?"
    answer: ""          # empty while drafting: shown as "Resposta por definir" on staging, hidden in production
```

A button under the author (for example the study PDF):

```yaml
download:
  label: "Download PDF"
  href: "/estudos/tempo-de-cuidar.pdf"   # a file in /public (downloads directly) or an https:// link (opens in a new tab)
```
