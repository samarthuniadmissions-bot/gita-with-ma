# gita-with-ma

[Learn with Ma](https://ma-teaches-geeta.rishika3008.chatgpt.site/) · [First shloka](https://ma-teaches-geeta.rishika3008.chatgpt.site/bhagavad-gita/1/1)

Ma recites the Bhagavad Gita and explains each shloka in Hindi. The site pairs her recordings with Sanskrit text, transliteration, translations and practice exercises.

## Local preview

Use Node.js 20 or later. Run `node preview.mjs` from the repository root and open http://127.0.0.1:4173. The preview uses browser storage for progress and links to the live public media. Sign-in and teacher uploads require the hosted runtime.

## Hosted application

- `public/` contains the lesson interface, text, styles, artwork, fonts and search metadata.
- `node build.mjs` packages the frontend and Worker in `dist/server/index.js`. Local audio and video files are optional and excluded from Git.
- `server.mjs` serves lesson pages and the media catalogue. The production deployment uses a private object store bound as `BUCKET`, a trusted authentication gateway and server-side teacher authorization. Set `TEACHER_EMAIL` privately when configuring a new deployment. Strip untrusted identity headers at the gateway.
- The catalogue references existing media objects. Recordings, personal progress, credentials and deployment settings stay outside the repository.

The public site is hosted separately. A GitHub commit alone does not deploy a new version.
