# Vercel entry point: every /api/* request lands here (see vercel.json) and goes to the FastAPI site.
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "backend"))

from app.main import site as app  # noqa: E402
