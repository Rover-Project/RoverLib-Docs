"""
Confere se os tutoriais acompanham a RoverLib: todo nome importado dela precisa existir.
Não executa os tutoriais. Com a RoverLib instalada:  python -m pytest tutoriais
"""
import ast
import importlib
from pathlib import Path

import pytest

ARQUIVOS = sorted(f for f in Path(__file__).parent.rglob("*.py") if f.name != Path(__file__).name)


@pytest.mark.parametrize("arquivo", ARQUIVOS, ids=lambda f: "/".join(f.parts[-2:]))
def test_imports_da_roverlib_existem(arquivo):
    for no in ast.walk(ast.parse(arquivo.read_text(encoding="utf-8"), filename=str(arquivo))):
        if isinstance(no, ast.Import):
            for item in no.names:
                if item.name.split(".")[0] == "roverlib":
                    importlib.import_module(item.name)
        elif isinstance(no, ast.ImportFrom) and not no.level and no.module.split(".")[0] == "roverlib":
            modulo = importlib.import_module(no.module)
            for item in no.names:
                if not hasattr(modulo, item.name):
                    importlib.import_module(f"{no.module}.{item.name}")   # pode ser um submódulo
