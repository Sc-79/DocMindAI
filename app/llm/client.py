
import os
import requests
from dotenv import load_dotenv

load_dotenv()


def generate_response(
    prompt: str,
    json_mode: bool = True
) -> str:
    """Generate a response using the local Ollama model."""

    provider = os.getenv("LLM_PROVIDER", "ollama")

    if provider != "ollama":
        raise ValueError(f"Unsupported LLM provider: {provider}")

    base_url = os.getenv(
        "OLLAMA_BASE_URL",
        "http://localhost:11434"
    )

    model = os.getenv("OLLAMA_MODEL", "qwen2.5:3b")

    payload = {
        "model": model,
        "messages": [
            {"role": "user", "content": prompt}
        ],
        "stream": False
    }

    if json_mode:
        payload["format"] = "json"

    try:
        response = requests.post(
            f"{base_url}/api/chat",
            json=payload,
            timeout=180
        )

        response.raise_for_status()

        result = response.json()
        return result["message"]["content"]

    except requests.RequestException as exc:
        raise RuntimeError(
            f"Ollama request failed: {exc}"
        ) from exc
