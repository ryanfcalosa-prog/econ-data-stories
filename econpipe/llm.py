"""Gemini wrapper. Always asks for JSON and retries on bad output.
MockLLM exists only for offline dry runs and tests; it never reaches YouTube."""
from __future__ import annotations

import json
import re
import time

from .config import secret


class LLMError(RuntimeError):
    pass


def _parse_json(text: str):
    text = text.strip()
    m = re.search(r"```(?:json)?\s*(.*?)```", text, re.S)
    if m:
        text = m.group(1)
    return json.loads(text)


class GeminiLLM:
    def __init__(self, model: str, fallback: str | None = None, temperature: float = 0.7):
        from google import genai  # imported lazily so tests run without it
        self._genai = genai
        self.client = genai.Client(api_key=secret("GEMINI_API_KEY", required=True))
        self.models = [m for m in (model, fallback) if m]
        self.temperature = temperature
        self.exhausted: set[str] = set()

    def json(self, prompt: str, system: str, temperature: float | None = None, retries: int = 4):
        from google.genai import types
        last = None
        for model in [m for m in self.models if m not in self.exhausted] or self.models[-1:]:
            for attempt in range(retries):
                try:
                    resp = self.client.models.generate_content(
                        model=model,
                        contents=prompt,
                        config=types.GenerateContentConfig(
                            system_instruction=system,
                            temperature=self.temperature if temperature is None else temperature,
                            response_mime_type="application/json",
                        ),
                    )
                    return _parse_json(resp.text)
                except Exception as exc:  # rate limit, bad JSON, model retired
                    last = exc
                    msg = str(exc)
                    print(f"[llm] {model} attempt {attempt + 1} failed: {msg[:160]}")
                    if ("429" in msg or "RESOURCE_EXHAUSTED" in msg) and model != self.models[-1]:
                        # Quota used up: waiting minutes rarely helps, so use the fallback model for the rest of the run.
                        print(f"[llm] {model} quota exhausted; switching to {self.models[-1]} for this run")
                        self.exhausted.add(model)
                        break
                    busy = any(code in msg for code in ("503", "429", "UNAVAILABLE", "RESOURCE_EXHAUSTED"))
                    # Busy servers recover in minutes, not seconds: back off hard.
                    time.sleep((30, 60, 120, 180)[attempt] if busy else 5 * (attempt + 1))
        raise LLMError(f"All Gemini attempts failed: {last}")


class MockLLM:
    """Deterministic stand-in: narrates the facts verbatim. Used by --offline."""

    def json(self, prompt: str, system: str, temperature: float | None = None, retries: int = 1):
        task = re.search(r"TASK: (\w+)", prompt).group(1)
        payload = json.loads(prompt.split("INPUT_JSON:", 1)[1])
        if task == "rank_topics":
            return {"ranking": [{"index": c["index"], "reason": "mock"} for c in payload["candidates"]]}
        if task == "write_script":
            facts = {f["id"]: f["text"] for f in payload["facts"]}
            scenes = []
            for sc in payload["scenes"]:
                body = " ".join(facts[f] + "." for f in sc["facts"])
                scenes.append({"id": sc["id"], "narration": f"{sc['brief']}. {body} " * 2})
            return {"title": payload["working_title"][:90], "intro": "Here is what the public data shows.",
                    "scenes": scenes, "outro": "That is what the numbers say. Sources are on screen and below."}
        if task == "write_shorts":
            out = []
            for sc in payload["scenes"][: payload["count"]]:
                out.append({"scene_id": sc["id"], "title": sc["brief"][:60],
                            "narration": f"{sc['brief']}. " + " ".join(sc["fact_texts"])})
            return {"shorts": out}
        if task == "review":
            return {"unsupported_claims": [], "investment_advice": False, "political_stance": False,
                    "causal_claims": [], "notes": "mock"}
        if task == "metadata":
            return {"title": payload["title"][:90], "description": "Mock description.",
                    "tags": ["economics", "data"], "thumbnail_text": "THE DATA"}
        raise LLMError(f"MockLLM: unknown task {task}")


def make_llm(settings: dict, offline: bool):
    if offline:
        return MockLLM()
    c = settings["llm"]
    return GeminiLLM(c["model"], c.get("fallback_model"), c.get("temperature", 0.7))
