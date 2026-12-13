import json
import shutil
import subprocess
from pathlib import Path

import pytest

ARREL = Path(__file__).resolve().parent.parent
JS_PROJECTE = ARREL / "static" / "js"
JS_PROVES = Path(__file__).resolve().parent / "js"


@pytest.fixture(scope="module")
def executar_cas(tmp_path_factory):
    if shutil.which("node") is None:
        pytest.skip("Cal Node.js per executar la lògica pura en JavaScript")

    directori = tmp_path_factory.mktemp("js")
    for fitxer in JS_PROJECTE.glob("*.js"):
        shutil.copy(fitxer, directori / fitxer.name)
    for fitxer in JS_PROVES.glob("*.js"):
        shutil.copy(fitxer, directori / fitxer.name)
    (directori / "package.json").write_text('{"type": "module"}', encoding="utf-8")

    def _executar(nom_cas):
        resultat = subprocess.run(
            ["node", nom_cas],
            cwd=directori,
            capture_output=True,
            text=True,
            check=False,
        )
        if resultat.returncode != 0:
            raise AssertionError(
                f"Error executant el cas JS '{nom_cas}':\n{resultat.stderr}"
            )
        return json.loads(resultat.stdout)

    return _executar
