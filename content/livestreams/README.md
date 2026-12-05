# PCN ao vivo — how to add a session

One Markdown file per session in this folder. Only the front matter is used.
The file name is just an identifier (for example `2027-01-avaliacao-internamento.md`).

## Before the session

1. Create the event on Luma (Portuguese), with the Google Meet link and a note that the session is recorded.
2. Ask Claude for a session file with the Luma link, date, time, title, description and speaker.
3. Paste it here, keep `draft: true` until it is checked on staging, then set `draft: false` and merge.

## After the session

Upload the recording to YouTube and add `youtubeUrl` to the file. Until then, the card shows "Gravação em breve".
The card switches from Luma to YouTube by itself when the session ends; no deploy needed for that.

## Front matter

```yaml
---
title: "Avaliação nutricional em internamento"     # required, Portuguese
titleEmphasis: "Avaliação nutricional"            # optional: opening words in italic on the thumbnail
description: "Uma ou duas frases."               # required
start: "2027-01-07T20:00"                        # required, Lisbon time, in quotes
durationMinutes: 30                              # optional; default set in lib/livestreams.ts
speaker: "ricardo-ferreira"                      # a key from content/blog/authors.json
tone: "blue"                                     # "blue" or "green" thumbnail
lumaUrl: "https://luma.com/…"                    # required
youtubeUrl: ""                                   # add after the session
draft: false
---
```

No real patient data on screen, live or in recordings.
