# Sample 2 — weatherlib (Python)

The `project/` folder is a small fixture Python library. `README.md` next to this note is the unedited output of:

```bash
node dist/src/cli.js examples/sample-python-lib/project --out examples/sample-python-lib/README.md
```

**Detected from real files**

- Name `weatherlib` and the description, from `pyproject.toml`
- Python stack: Flask and pytest, from `requirements.txt`
- Install command `pip install -r requirements.txt` and test command `pytest`
- Test suite feature, from the real `test_weather.py` file
- MIT license and the copyright holder, from the `LICENSE` file

**Marked TODO**

- Run commands: no start script or entry point exists in the fixture, so the Run section is a TODO instead of an invented command.
- Usage: always a TODO. The generator never invents a usage example.
