# SmogGuard: Pre-Submission Verification Checklist (§14.5)

| Step | Item                                             | Status | Notes                                                   |
| ---- | ------------------------------------------------ | ------ | ------------------------------------------------------- |
| 1    | Production build (`npm run build`)               | PASS   | 13 routes generated with 0 errors                       |
| 2    | Golden vector tests (`npm test`)                 | PASS   | 66/66 test cases passed (G-1 through G-10)              |
| 3    | TypeScript typecheck (`npx tsc --noEmit`)        | PASS   | Strict mode, 0 errors                                   |
| 4    | No hardcoded secrets in repository               | PASS   | `.env.local` untracked, `.env.example` empty            |
| 5    | No emojis in landing page or submission text     | PASS   | Replaced with SVG icons & plain text                    |
| 6    | WCAG 2.2 AA Contrast & Theme Fallbacks           | PASS   | Light, Dark, System, High Contrast, Reduced Glass       |
| 7    | Offline / AI Disabled Fallback                   | PASS   | Deterministic templates active when API key absent      |
| 8    | Five tabs fully functional                       | PASS   | Today, Home, Switch, Community, Impact                  |
| 9    | Setup wizard & Place picker                      | PASS   | Search places via Open-Meteo, AI description extraction |
| 10   | Traceability table in `/about`                   | PASS   | All 10 challenge brief phrases mapped with links        |
| 11   | Form answers under 1,024 characters              | PASS   | 895 chars and 818 chars respectively                    |
| 12   | Three LinkedIn post captions ready               | PASS   | Emojis removed, technical and story-led versions        |
| 13   | Scientific references and assumptions documented | PASS   | `docs/ASSUMPTIONS.md` complete                          |
