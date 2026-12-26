# Portfolio and its pipeline

## Pipeline
```mermaid
flowchart LR
  B[Branch] --> PR[Pull request]
  PR --> P[Vercel preview]
  PR --> D["Checks: HTML and accessibility, links, tests, secrets"]
  PR --> AI[AI review and risk label]
  D --> M[Merge to main]
  M --> Prod[Vercel production]
```

| Step | Type | Catches |
|---|---|---|
| HTML validation | deterministic | invalid markup, common accessibility faults |
| Link check | deterministic | missing local files and anchors |
| Unit tests | deterministic | broken risk rules |
| gitleaks | deterministic | committed secrets |
| AI review | probabilistic | unclear or risky changes |

## Risk rule
`level = max(fixed rules, model)`. **High:** CI, scripts, prompts, `vercel.json`. **Medium:** over 15 files or 400 lines, `package.json`, deleted tests. Otherwise **low**.
Low: read the AI review. Medium: also try the preview. High: also read the whole diff. A person always merges.

## Set up
1. Edit `index.html`: name, about text, projects and GitHub link.
2. Create a **public** GitHub repository and push this folder to `main`.
3. In Vercel: Add New > Project, import the repository, Deploy.
4. Settings > Secrets and variables > Actions: add `ANTHROPIC_API_KEY`, or `AI_API_KEY` with the variables `AI_BASE_URL` and `MODEL` (see `scripts/ask-model.sh`).
5. Make a branch, change something, open a pull request.
6. Settings > Rules: protect `main`, require a pull request and the status checks `checks` and `secrets`.
7. Add the live URL here and on your CV: `https://portfolio-assingment-bice.vercel.app/`

## Limits
A pull request can edit the script and prompts that judge it, so read any change to them yourself.

`scripts/ask-model.sh` comes from Signifly's CI kit (MIT, see `LICENSE-ci-kit`).
