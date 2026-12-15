# Deploy guide (GitHub and Vercel)

Code: https://github.com/mohitkhandelwal77/workradar (public, note "WorkRadar v1"). No keys are in any file.

## Put it online (about 5 minutes, you do this in Vercel)
1. Go to vercel.com and sign in with GitHub.
2. **Add New > Project**, pick **workradar**, leave every setting as it is, press **Deploy**. The app opens, with the ready-made summary (no AI yet).
3. Get a Gemini key at aistudio.google.com (Get API key). Do not paste it in chat or in any file.
4. In Vercel: your project > **Settings > Environment Variables** > name `GEMINI_API_KEY`, paste the key as the value, save.
5. **Deployments > the latest one > Redeploy**. The key is only read when the app starts, so this step is needed.
6. Put the live link in `README.md` (line "Live:") and in `docs/AI_WORKFLOW.md`.

## If the AI says "unavailable" (we hit this)
The default model name `gemini-flash-latest` answered "503" (busy). Add a second variable `GEMINI_MODEL` (type Config) with a named model such as `gemini-3.5-flash-lite`, then Redeploy.

## Check it worked
- Dashboard banner says "AI-written" (not "Ready-made"). Regenerate changes the wording.
- Every chip in the summary opens a real item.
- Remove the key in Vercel and redeploy: the banner goes back to "Ready-made" and nothing breaks.
- Then run `tests/eval-set.md` by hand against the live AI.

## Later changes
Save to GitHub again and Vercel redeploys by itself. Change `GEMINI_MODEL` in the same settings page to switch AI model (default `gemini-flash-latest`).
