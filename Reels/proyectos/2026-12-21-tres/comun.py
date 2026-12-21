"""Ayudas para armar specs de bere.py a partir de palabras.json (videos del 2026-12-14)."""
import json, unicodedata
def norm(s): return unicodedata.normalize("NFD", s.lower()).encode("ascii", "ignore").decode().strip(".,?¿!¡\"' ")
class Armador:
    def __init__(self, path):
        self.w = json.load(open(path))["words"]; self.toks = [norm(x["w"]) for x in self.w]; self.pos = 0
    def find(self, t):
        """busca la palabra t desde la posición actual; "0%" puede ser 2 tokens ("0" + "%")."""
        n = norm(t)
        for i in range(self.pos, len(self.toks)):
            if self.toks[i] == n: self.pos = i + 1; return self.w[i]["start"]
            if i + 1 < len(self.toks) and self.toks[i] + self.toks[i + 1] == n: self.pos = i + 2; return self.w[i]["start"]
        raise SystemExit(f"no encuentro '{t}' después de la posición {self.pos}")
    def lines(self, spec, todo_en=None):
        """spec: ["Can/w you/w buy/w", "in/w the/w Poconos/y"]; todo_en = t → todas las palabras aparecen juntas en t
        (preguntas completas antes de que las diga). "palabra/w=texto" muestra otro texto (corrección)."""
        out = []
        for ln in spec:
            row = []
            for item in ln.split():
                t, c = item.rsplit("/", 1)
                shown = None
                if "=" in c: c, shown = c.split("=", 1); shown = shown.replace("_", " ")
                at = self.find(t)
                d = shown or t
                row.append([d.upper() if c == "y" else d, c, round(todo_en if todo_en is not None else at, 2)])
            out.append(row)
        return out
