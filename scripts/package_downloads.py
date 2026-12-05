"""Package the published portfolio as standalone HTML and editable source."""
from pathlib import Path
import subprocess

root = Path(__file__).resolve().parents[1]
out = root / "dist/downloads"
out.mkdir(parents=True, exist_ok=True)
subprocess.run(["node", "scripts/standalone.mjs", str(out / "Atharv-Computing-Lab.html")],
               cwd=root, check=True)
subprocess.run(["git", "archive", "--format=zip", "--prefix=portfolio/",
                "--output", str(out / "portfolio-source.zip"), "HEAD"],
               cwd=root, check=True)
(out / "index.html").write_bytes((root / "scripts/downloads.html").read_bytes())
