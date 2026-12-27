# Clarai

Local prototype for conversational data visualization. Run commands from the repository root in PowerShell.

## First run on a teammate's computer

Install Python 3.12, Git and optionally Ollama. Node.js is needed only for the calculation tests.

```powershell
python -m venv .venv
.\.venv\Scripts\python -m pip install -r requirements.txt
.\.venv\Scripts\python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

Open http://127.0.0.1:8000 and click **Try sample**. Choose a metric. At 40 the current batch has English 280, Math 260 and Physics 200 total marks. English has a 100% pass rate, while 50% of students passed every subject. The previous batch lists columns in a different order. Compare means when class sizes differ.

To enable typed questions, open Ollama or run `ollama serve` in another terminal. Run `ollama list` and only if missing run `ollama pull qwen3.5:4b`. Ask "Show average marks by subject". Check the selected metric. The model can misclassify requests. Only the question goes to Ollama. No conversation history yet. Use small synthetic UTF-8 CSVs without quotes, one unique ID per row, marks out of 100 and no empty scores. The pass mark is inclusive. Reload to clear the data.

Run `node tests/marks.js` and `python -m unittest discover -s tests` before submitting changes.

## Team workflow

Use main for reviewed releases. Suggested work areas are feature/integration (owner), feature/frontend, feature/data and feature/voice. Assign one to each member. Branches start at the same commit. A push to a feature branch leaves main unchanged. On a shared repository, branch names alone do not restrict writers.

After the owner has pushed all branches and granted access, each teammate runs the following with their assigned branch.

```powershell
git clone https://github.com/OWNER/clarai.git
cd clarai
git switch feature/data
git branch --show-current
```

Edit files, run tests, then stage only intended changes. Example for a README edit on the data branch.

```powershell
git add README.md
git diff --cached
git commit -m "Document CSV input rules"
git push -u origin feature/data
```

Open a pull request with main as base and feature/data as compare. Request owner review. After merge, start a fresh feature branch from updated main for the next task.

For strict owner control without paid private branch protection, keep the central private repository owner-only. Share a reviewed source archive with the team, have them work in separate private repositories and send git patches for owner review. For shared private write access without branch protection, the PR workflow is an agreement only.

Never commit real student records, recordings, credentials or model weights. Check staged changes even with .gitignore.
