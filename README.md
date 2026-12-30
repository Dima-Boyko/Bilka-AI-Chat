# Bilka AI Chat («Білка» - ШІ Чат)

A local-first, browser-stored AI chat client built with vanilla JavaScript, supporting both **Ollama** (for private local inference) and the **Google Gemini API**. Designed for roleplay characters, interactive stories (D&D), and everyday conversations.

> **Note:** The user interface, prompts, and settings labels are in **Ukrainian** (українською мовою).

## Key Features

- **Dual LLM Backends:** Connect to a local **Ollama** instance for complete privacy or use the **Gemini API** (`gemini-` models via `generateContent`).
- **Local-First Storage:** Chats, settings, and memory summaries stay in your browser (`localStorage`), meaning data isn't sent to third-party servers when running locally with Ollama.
- **Backup & Restore (`.blj`):** Export and import chat backups as human-readable JSON files with the `.blj` extension (also supports `.json`). The structure includes a `scope` field (`all` or `single`) for full backups or individual chat exports.
- **Characters & Story Modes:** Supports dedicated AI personas (`character_personality` / `first_scene`) as well as narrator-style story chats (with optional static or AI-generated first messages).
- **Context Memory Agent:** Periodically summarizes conversation history with a configurable delay to keep context manageable.
- **Privacy Controls:** Optional name anonymization before sending prompts to external AI APIs.

## Quick Start

1. Open or serve the project in a modern browser.
2. Open **Settings** (in Ukrainian) and configure either:
   - **Gemini API Key** (from Google AI Studio), or
   - **Ollama Local Host** (e.g., `http://127.0.0.1:11434`) and **Ollama Local Model** (e.g., `llama3.2:3b`).
3. If using Ollama from another host or browser origin, verify `OLLAMA_HOST`, `OLLAMA_ORIGINS`, and firewall rules.

## Project Notes

- **Language:** English documentation; **Ukrainian UI**.
- **Data format:** JSON-based `.blj` / `.json` backups (verify structure before overwriting existing chats).
- **Storage limit:** Because `localStorage` is typically limited to 5–10 MB in browsers, regular `.blj` backups are recommended for long histories.
