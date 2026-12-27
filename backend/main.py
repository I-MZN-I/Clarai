from pathlib import Path
import json
from urllib.request import Request, urlopen

from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

app = FastAPI(title="Clarai")
ROOT = Path(__file__).resolve().parents[1]
OPTIONS = ("sum", "mean", "pass", "clarify")


class Prompt(BaseModel):
    question: str = Field(min_length=1, max_length=500)


@app.post("/api/intent")
def intent(prompt: Prompt):
    payload = {
        "model": "qwen3.5:4b", "stream": False, "think": False,
        "format": {"type": "object", "properties": {
            "metric": {"type": "string", "enum": list(OPTIONS)}
        }, "required": ["metric"]},
        "messages": [
            {"role": "system", "content": (
                "Classify the question for ALL subjects across loaded batches. "
                "sum = total marks per subject, mean = average score per subject, "
                "pass = percentage passing per subject. For ambiguous questions, "
                "filters, specific subjects, other tasks or multiple metrics use clarify."
            )},
            {"role": "user", "content": prompt.question},
        ],
    }
    request = Request("http://127.0.0.1:11434/api/chat", json.dumps(payload).encode(),
                      {"Content-Type": "application/json"})
    try:
        with urlopen(request, timeout=90) as response:
            answer = json.loads(json.load(response)["message"]["content"])
        metric = answer["metric"]
        if metric in OPTIONS:
            return {"metric": metric}
    except (OSError, ValueError, TypeError, KeyError):
        pass
    raise HTTPException(503, "Check Ollama and qwen3.5:4b, or select a metric manually.")


app.mount("/samples", StaticFiles(directory=ROOT / "samples"))
app.mount("/", StaticFiles(directory=ROOT / "frontend", html=True))
