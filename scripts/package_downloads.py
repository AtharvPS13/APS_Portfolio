"""Package a double-clickable HTML edition and all six editable checkpoints."""
from pathlib import Path
import io
import subprocess
import zipfile

root = Path(__file__).resolve().parents[1]
out = root / "dist/downloads"
out.mkdir(parents=True, exist_ok=True)
subprocess.run(["node", "scripts/standalone.mjs", str(out / "Atharv-Computing-Lab.html")],
               cwd=root, check=True)

with zipfile.ZipFile(out / "portfolio-source.zip", "w", zipfile.ZIP_DEFLATED) as bundle:
    revisions = [("HEAD", "portfolio/")]
    revisions += [(f"phase-{i}", f"portfolio/checkpoints/phase-{i}/") for i in range(1, 6)]
    for revision, prefix in revisions:
        snapshot = subprocess.check_output(["git", "archive", "--format=zip", revision], cwd=root)
        with zipfile.ZipFile(io.BytesIO(snapshot)) as source:
            for item in source.infolist():
                if not item.is_dir():
                    bundle.writestr(prefix + item.filename, source.read(item))
(out / "index.html").write_bytes((root / "scripts/downloads.html").read_bytes())
