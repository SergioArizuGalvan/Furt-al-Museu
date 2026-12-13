import glob
import json
import os

from flask import Flask, abort, jsonify, render_template, request

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

PUNTS_PER_OBRA = 100
TEMPS_MAXIM_BONUS = 120
PENALITZACIO_PER_DETECCIO = 50

app = Flask(__name__)
app.config["NIVELLS_DIR"] = os.path.join(BASE_DIR, "data", "levels")


def carregar_nivell(nivell_id):
    """Carrega la definició d'un nivell des del fitxer JSON corresponent."""
    ruta = os.path.join(app.config["NIVELLS_DIR"], f"level_{nivell_id}.json")
    if not os.path.isfile(ruta):
        return None
    with open(ruta, encoding="utf-8") as fitxer:
        return json.load(fitxer)


def calcular_puntuacio(
    obres_recollides,
    total_obres,
    temps_segons,
    deteccions=0,
):
    """Calcula la puntuació d'una partida de forma pura.

    Es donen 100 punts per cada obra recollida, un bonus de temps que
    disminueix a mesura que avança el rellotge (fins a 120 segons) i es
    resten 50 punts per cada detecció. La puntuació no baixa de zero.
    """
    bonus_temps = max(0, TEMPS_MAXIM_BONUS - int(temps_segons))
    punts = (
        obres_recollides * PUNTS_PER_OBRA
        + bonus_temps
        - deteccions * PENALITZACIO_PER_DETECCIO
    )
    return max(0, punts)


@app.get("/")
def index():
    return render_template("index.html")


@app.get("/api/nivells")
def llistar_nivells():
    patro = os.path.join(app.config["NIVELLS_DIR"], "level_*.json")
    resum = []
    for ruta in glob.glob(patro):
        with open(ruta, encoding="utf-8") as fitxer:
            dades = json.load(fitxer)
        resum.append(
            {
                "id": dades["id"],
                "nom": dades["nom"],
                "dificultat": dades.get("dificultat"),
                "parametres": dades.get("parametres", {}),
            }
        )
    resum.sort(key=lambda nivell: nivell["id"])
    return jsonify(resum)


@app.get("/api/nivell/<int:nivell_id>")
def obtenir_nivell(nivell_id):
    nivell = carregar_nivell(nivell_id)
    if nivell is None:
        abort(404, description="Nivell no trobat")
    return jsonify(nivell)


@app.post("/api/puntuacio")
def puntuar_partida():
    dades = request.get_json(silent=True)
    if not isinstance(dades, dict):
        abort(400, description="Es requereix un cos JSON")

    camps = ("obres_recollides", "total_obres", "temps_segons")
    if any(camp not in dades for camp in camps):
        abort(400, description="Falten camps obligatoris")

    obres_recollides = dades["obres_recollides"]
    total_obres = dades["total_obres"]
    temps_segons = dades["temps_segons"]
    deteccions = dades.get("deteccions", 0)

    if not all(
        isinstance(valor, (int, float)) and not isinstance(valor, bool)
        for valor in (obres_recollides, total_obres, temps_segons)
    ):
        abort(400, description="Els camps han de ser numèrics")

    if (
        not isinstance(deteccions, int)
        or isinstance(deteccions, bool)
        or deteccions < 0
    ):
        abort(400, description="Les deteccions han de ser un enter no negatiu")

    if obres_recollides < 0 or total_obres < 0 or temps_segons < 0:
        abort(400, description="Els camps no poden ser negatius")

    if obres_recollides > total_obres:
        abort(400, description="Les obres recollides no poden superar el total")

    bonus_temps = max(0, TEMPS_MAXIM_BONUS - int(temps_segons))
    penalitzacio = deteccions * PENALITZACIO_PER_DETECCIO
    punts = calcular_puntuacio(
        obres_recollides,
        total_obres,
        temps_segons,
        deteccions,
    )
    return jsonify(
        {
            "obres_recollides": obres_recollides,
            "total_obres": total_obres,
            "temps_segons": temps_segons,
            "deteccions": deteccions,
            "bonus_temps": bonus_temps,
            "penalitzacio": penalitzacio,
            "puntuacio": punts,
        }
    )


if __name__ == "__main__":
    app.run(debug=True)
