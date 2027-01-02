<p align="center">
  <a href="https://romsay.vercel.app/">
    <img src="./public/romsay.png" width="760" alt="Romsay — You don’t have to figure it all out alone." />
  </a>
</p>

<h1 align="center">Romsay</h1>

<p align="center">
  Romsay helps young people in Cambodia talk through difficult days in Khmer or English and find professional support.
</p>

<h3 align="center">
  <a href="https://romsay.vercel.app/">Open Romsay</a> ·
  <a href="#-installation">Installation</a> ·
  <a href="#-documentation">Documentation</a> ·
  <a href="#-whats-new">What’s new</a> ·
  <a href="#contributing">Contributing</a>
</h3>

## 🌸 Features

| 💬 [Sora AI](https://romsay.vercel.app/sora) | 🫶 [Find professional support](https://romsay.vercel.app/support) | 🏠 [Homepage chat](https://romsay.vercel.app/) |
| --- | --- | --- |
| Talk about how you feel, ask for a coping idea, or simply ask Sora to listen. Switch between Khmer and English as you go. | Search for professionals and organizations in Cambodia. Filter by service and language, then choose Phnom Penh or phone counselling. | Open **Sora AI** in the bottom-right corner. Minimize it to browse, then return to your conversation and draft. |

> [!IMPORTANT]
> Sora is an AI wellness companion. It cannot diagnose conditions, contact a provider or dispatch emergency help. The directory lists contact information for people who want to reach out directly.

## 📦 Installation

[Use Romsay in your browser](https://romsay.vercel.app/) without installing anything. To run a local copy, start with the frontend. The homepage and support directory work without an API key.

<details>
<summary><strong>Run the website with React and Vite</strong></summary>

Install Git and Node.js 22 or newer, then run these commands.

```sh
git clone https://github.com/JabChay-Dev/romsay.git
cd romsay
npm ci
npm run dev
```

Open [localhost:5173](http://localhost:5173/) or the address Vite prints in your terminal.

</details>

<details>
<summary><strong>Enable Sora chat with Flask</strong></summary>

Open a second terminal in the repository root. Use Python 3.11 or newer to create a virtual environment.

```sh
python -m venv .venv
```

| Shell | Activation command |
| --- | --- |
| Windows PowerShell | `.\.venv\Scripts\Activate.ps1` |
| macOS or Linux | `source .venv/bin/activate` |

Set `GEMINI_API_KEY` in the backend environment. Keep it out of Git and frontend variables.

```sh
python -m pip install -r requirements.txt
python -m backend.app
```

Leave `VITE_SORA_API_URL` unset locally. Vite forwards chat requests to Flask on port 5000. Check [Flask health](http://127.0.0.1:5000/health), then configure sign-in below to test chat.

</details>

### Accounts and database

1. Copy [.env.example](.env.example) to `.env.local`. Fill in the Supabase URL and anonymous key, then restart Vite. Only use public values in `VITE_` variables.
2. Enable Google sign-in in Supabase and allow the app callback at `http://localhost:5173/auth/callback` and the corresponding deployed URL. Adjust the port if Vite uses another one.
3. Set `SUPABASE_URL`, `SUPABASE_ANON_KEY` and `GEMINI_API_KEY` in the Flask process environment before starting it. Flask does not load Vite’s `.env.local`.
4. Use an existing Supabase project with `user_profiles`, `romsay_conversations`, `romsay_messages`, `romsay_moods`, `romsay_journal` and `support_providers`. The [included migration](supabase/migrations/20270102164107_gentle_pause_reflections.sql) adds `romsay_reflections` only. **A fresh database needs additional schema and access policies.** Verify that each account can access only its own private records.

## ✨ What's new?

- [Gentle Pause](https://romsay.vercel.app/gentle-pause) offers breathing exercises, grounding, guided reflection and a break timer.
- [Mood Tracker & Journal](https://romsay.vercel.app/mood) lets you record moods, review trends and write journal entries.
- [My profile](https://romsay.vercel.app/profile) lets you edit your details and choose whether Sora uses them.

## 📚 Documentation

<details>
<summary><strong>Project structure</strong></summary>

| Path | Responsibility |
| --- | --- |
| [src/App.jsx](src/App.jsx) | Routes and shared layout |
| [src/components](src/components) and [src/styles](src/styles) | Shared navigation, branding, footer and responsive styles |
| [src/auth](src/auth) and [profile](src/features/profile) | Sign-in, session handling and profile editing |
| [Gentle Pause](src/features/gentle-pause) and [mood journal](src/features/mood-journal) | Exercises, check-ins and saved entries |
| [src/features/home](src/features/home) | Landing page, feature cards and illustrations |
| [src/features/sora](src/features/sora) | Chat page and widget, session state, streaming client and local link buttons |
| [src/features/support](src/features/support) | Directory UI, public catalog, search and expiry rules |
| [backend/app.py](backend/app.py) | Flask application, CORS, request limits and health check |
| [backend/sora](backend/sora) | Chat endpoint, scope checks, language handling, prompts and Sora chat client |
| [public](public) | Favicon, social preview, search verification and crawler files |

When features change, update [Sora’s website guide](backend/sora/website.py). Keep returned page keys aligned with the local destinations in [ChatMessage.jsx](src/features/sora/components/ChatMessage.jsx).

</details>

<details>
<summary><strong>Chat API and streaming</strong></summary>

The chat endpoint accepts `messages`, optional `recap` and optional `stream`. Streaming uses newline-delimited JSON with text deltas followed by completion or error. Direct replies can return ordinary JSON even when streaming is requested. Keep testing both response formats.

</details>

<details>
<summary><strong>Deploy to Vercel and Render</strong></summary>

- **Vercel** builds the frontend with `npm run build` and publishes `dist/`. Set `VITE_SORA_API_URL` to the external HTTPS backend origin before building. Production chat requires a different origin from the frontend. [vercel.json](vercel.json) handles direct page visits. [api/sora/chat.py](api/sora/chat.py) also exposes the Flask app as a Python function.
- **Render** uses the repository root. Install with `pip install -r requirements.txt` and start with `gunicorn --bind 0.0.0.0:$PORT --timeout 65 backend.app:app`. Set `GEMINI_API_KEY` as a secret. Optionally set `GEMINI_MODEL` to an available Flash model. Model discovery is cached per worker for ten minutes.
- Check `GET /health` and `POST /api/sora/chat` separately. The browser origin allowed by Flask is `https://romsay.vercel.app`. The chat API requires a verified Supabase bearer token; it has no built-in rate limit. Monitor quota and configure abuse controls at the gateway.

</details>

## Contributing

[Report a bug](https://github.com/JabChay-Dev/romsay/issues/new) or [open a pull request](https://github.com/JabChay-Dev/romsay/pulls). Describe what changed and how you tested it. For a chat issue, use a fictional example and include the language you used. Keep personal conversations and identifying details out of public reports.

For directory updates, verify contact details against the provider’s own website and update the review date in the [catalog](src/features/support/catalog.js) and database. For interface changes, check both phone and desktop layouts.

<details>
<summary><strong>Run tests and evaluate Sora</strong></summary>

Run these commands from the repository root with the Python environment active.

```sh
npm test
npm run build
python -m unittest discover -s tests
python -X utf8 -m scripts.evaluate_sora
```

The build runs frontend tests before writing `dist/`. Use `npm run preview` to inspect the build. Backend tests mock the AI service. The evaluation command prints 50 synthetic cases offline. To evaluate an authorized deployment, set `SORA_EVAL_TOKEN` in your environment to a valid Supabase access token and append `--url <your-authorized-backend-url> --limit 5`; this uses API quota. Never share the token in chat or source files. Review responses manually for language, relevance, repetition and safety review. Automated flags cover only a few checks.

</details>

## Privacy and safety

Sora sends up to 19 recent messages and selected excerpts from earlier user messages to an external AI service for processing. Minimizing the chat keeps it open on the current page. **Clear chat** permanently deletes the current user’s saved conversation messages after confirmation; refreshing retains them. Avoid sharing sensitive details.

Directory searches and filters stay in the browser. Each listing shows when its public contact information was checked. Confirm fees and availability directly with the provider.
