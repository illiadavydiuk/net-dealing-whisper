# AGENTS.md

This project is **Whisper.Client.New**, the frontend for the Whisper secure messenger.

User-facing text must be in Ukrainian. Code, API names, technical terms, and development instructions are in English.

## Technology

- React 19
- TypeScript and TSX
- Vite 8
- React Router
- Axios
- SignalR
- Dexie/IndexedDB
- Tailwind CSS
- ESLint and Prettier

Work only inside `src/Whisper.Client.New/`. Do not modify `src/Whisper.Client/`, the server project, the root Docker configuration, or any other project without an explicit request.

## Project structure

- `src/app/` — application entry point, providers, and root layout.
- `src/router/` — routes and route guards.
- `src/pages/` — page entry points.
- `src/shared/` — shared frontend code, API client, UI components, and utilities.
- `public/` — static files.
- `index.html` — HTML entry point containing `<div id="root">`.

Before editing, read the relevant files and list every file you plan to change.

## Commands

Run all npm commands inside `src/Whisper.Client.New/`:

- `npm install`
- `npm run dev`
- `npm run lint`
- `npm run format`
- `npm run format:check`
- `npm run build`

A frontend task is complete only when these pass:

```bash
npm run lint
npm run format:check
npm run build
```

Always report the command names and their results.

## React and TypeScript

- Use function components and hooks.
- Use React 19 APIs: `createRoot`, not `ReactDOM.render`.
- Follow the Rules of Hooks:
  - Call hooks only at the top level of a component or custom hook.
  - Never call hooks inside conditions, loops, or after a conditional return.
- Do not copy props or server data into state solely for rendering.
- Compute derived values during render.
- Use a stable `key` from the data, never the array index.
- Use semantic HTML:
  - `<button>` for actions.
  - `<a href>` for navigation.
  - `<label>` for every form field.
  - `alt` on every `<img>`.
- Do not use `dangerouslySetInnerHTML`.
- Do not add `propTypes` or `defaultProps` to function components.
- Use typed props and default parameters instead of `any` where possible.
- Keep server state and UI state separate.
- Do not change server DTO or API contracts from this frontend project without a separate request and backend alignment.

## Component structure

- Prefer one component per file, using PascalCase for names, for example `LoginForm.tsx`.
- Keep API, types, and helpers next to the feature or page that owns them.
- Do not move everything into `shared/utils` if the code has only one owner.
- Do not copy logic or components from `src/Whisper.Client/`.
- Preserve the existing naming and organization patterns in this project.
- Do not introduce a new feature architecture unless the task specifically requires it.

## API and async operations

- Use the existing HTTP client and DTO/type definitions instead of creating a parallel network layer.
- For React Router loaders, pass `request.signal` to requests when supported.
- New async requests must handle loading, error, cancellation, and success states correctly.
- Do not conceal HTTP errors with generic success messages.
- Never log plaintext messages, private keys, JWTs, or any other secrets.
- A client-side route guard does not replace server-side authorization.

## Cryptography and private data

- Store private keys only in local Dexie/IndexedDB state.
- Do not send private keys or recovery secrets in ordinary API fields.
- Do not write plaintext messages or keys to console logs.
- Do not copy private keys into React state solely for rendering.
- Verify authentication and chat membership on the server before allowing access to chat functionality.

## Dependencies and configuration

- Do not add, remove, or upgrade npm packages without an explicit request.
- Explain why a package is needed before changing it.
- Install packages only inside `src/Whisper.Client.New/`.
- After changing dependencies, update [package-lock.json](/home/chicago/c-sharp-net-dealing-whisper/src/Whisper.Client.New/package-lock.json).
- Do not change `package.json`, ESLint, Prettier, or Vite configuration without a task specifically about configuration.
- Do not run `npm audit fix --force`.
- Do not add ESLint-disable comments or turn off ESLint rules.
- Never put secrets or API keys in frontend code. Every `VITE_*` variable becomes public in the bundle.

## Change scope

- Make small changes limited to the requested task.
- Do not change unrelated code or restore another user's local changes.
- Do not redesign the entire structure for a small feature or bug fix.
- Do not add a test project or tooling only for a formal check.
- Use existing linters, formatters, and build scripts.

## How to work

1. Before editing, read the relevant files and check the Git state.
2. Identify the exact change scope and list the files that will change.
3. Preserve unrelated local changes and do not restore them.
4. Follow existing patterns and names in `Whisper.Client.New`.
5. After editing, run the smallest relevant verification.
6. For frontend changes in this directory, run:

   ```bash
   npm run lint
   npm run format:check
   npm run build
   ```

7. Briefly summarize the changes and report the verification results.
