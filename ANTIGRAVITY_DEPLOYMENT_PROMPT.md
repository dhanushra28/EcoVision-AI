# Prompt for Antigravity

Publish the existing EcoVision AI V1 app from this extracted package. Do not redesign or refactor.
Read DEPLOYMENT_GUIDE.md and PROJECT_STATE.md first.

Rules
- Never commit datasets, holdout files, `*.pth`, `*.zip`, `.env`, credentials, `ml/models/**` or `deploy_artifacts/`.
- Never use `git add .` or `git add -A`. Never force-push. Do not delete files already in the repository.
- Do not train anything, modify the V1 model, or present any prediction or test result you did not observe.
- Ask the owner before publishing the model weights, spending money, or if anything differs from this prompt.

Steps
1. `python tools/verify_package.py` must report 0 problems.
2. Compare this package with the owner's local EcoVision-AI project folder (read-only).
   If application files there are newer or different, report them and ask which to publish.
3. Run section 1 of DEPLOYMENT_GUIDE.md. Stop on any failure and show the output.
4. Clone https://github.com/dhanushra28/EcoVision-AI.git into a new empty folder. Confirm `main`.
   If it is no longer at b1119bc, review the new commits before continuing.
5. Copy into the clone only the paths listed in GIT_FILES.txt, then run
   `git add --pathspec-from-file=GIT_FILES.txt`.
6. Show `git status` and `git diff --cached --stat`. Confirm nothing forbidden is staged. Ask the owner to approve.
7. Commit "Deploy V1: current EcoVision AI application", push `main`, and confirm
   `git ls-remote origin refs/heads/main` equals `git rev-parse HEAD`.
8. With approval, run `python tools/make_model_archive.py` and create release v1.0.0 with
   `deploy_artifacts/ecovision_export.zip`.
9. Deploy Render, then Vercel, then set CORS_ORIGINS (guide sections 3 and 4).
10. Run section 5. Report the URLs, commit hash and each PASS/FAIL.
