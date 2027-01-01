# gita-with-ma

[Learn with Maa](https://ma-teaches-geeta.rishika3008.chatgpt.site/) · [First shloka](https://ma-teaches-geeta.rishika3008.chatgpt.site/bhagavad-gita/1/1)

Maa recites the Bhagavad Gita and explains each shloka in Hindi. The site pairs her recordings with Sanskrit text, transliteration, translations and practice exercises.

## Local preview

Use Node.js 20 or later. Run `node preview.mjs` from the repository root and open http://127.0.0.1:4173. The preview uses browser storage for progress and links to the live public media. Sign-in and teacher uploads require the hosted runtime.

## Hosted application

- `public/` contains the lesson interface, text, styles, artwork, fonts and search metadata.
- `node build.mjs` packages the frontend and Worker in `dist/server/index.js`. The published source’s embedded audio, captions and lightweight first video are included. Hosting identity is not committed.
- `server.mjs` serves lesson pages and the media catalogue. The production deployment uses a private object store bound as `BUCKET`, a trusted authentication gateway and server-side teacher authorization. Set `TEACHER_EMAIL` and, if the import endpoint is needed, `TRANSFER_TOKEN_SHA256` privately when configuring a new deployment. They are intentionally not committed. Strip untrusted identity headers at the gateway.
- The catalogue references existing hosted media objects. `MEDIA_MANIFEST.json` records their current public URLs, sizes, object IDs and embedded media hashes. The full-size hosted video objects, personal progress, credentials and deployment settings stay outside Git. The local preview uses existing live media; free sign-in and the three-guest-video limit are enforced by the hosted backend. A new standalone host needs compatible authentication and object storage, including a media copy.

The public site is hosted separately. A GitHub commit alone does not deploy a new version.

## Source snapshot

Source synchronized from published Sites version 43 (commit `ff0798cae67593c4bebd637385646a88e2bb540e`). The website pages, designs, lesson data, founder note and assets are copied as-is. The site-specific hosting manifest, Search Console ownership verification tag and sensitive authentication configuration are excluded; runtime authorization uses environment bindings. This repository retains the local preview. No rebuild or deployment was performed.

The live site restricts anonymous visitors to three distinct videos, offers free sign-in thereafter, includes the founder note only on the homepage, and provides speed and 10-second skip controls for all video lessons. AI dubbing and subtitles are enabled only where the actual verified language tracks exist; Shlokas 1.1–1.21, 1.24–1.25 and 1.39–1.46 have 12 subtitle languages and 11 translated dubs; the newly added track media are hosted in the live Site storage and listed in LANGUAGE_TRACK_MANIFEST.json. The remaining lessons retain Maa’s original audio.

All 701 written lessons have dedicated volume-leveled Sanskrit synthetic recitations. Chapter 1 files are embedded; later audio is hosted on the published Site storage, with checksum and offsets in RECITATION_MANIFEST.json. Written lessons offer both scripts or user-selected Roman/Devanagari. Saarthi is a grounded local-browser study assistant with optional AI question answering, microphone dictation and cited lesson context. See public/sanskrit-recitation-credits.txt and public/saarthi-credits.txt.
