import pytest

from app import app, calcular_puntuacio


@pytest.fixture
def client():
    app.config.update(TESTING=True)
    with app.test_client() as client:
        yield client


def test_obtenir_nivell_retorna_json(client):
    resposta = client.get("/api/nivell/1")

    assert resposta.status_code == 200
    dades = resposta.get_json()
    assert dades["id"] == 1
    assert isinstance(dades["mapa"], list)
    assert len(dades["obres"]) > 0
    assert "sortida" in dades
    assert len(dades["vigilants"]) == 2


def test_obtenir_nivell_inexistent(client):
    resposta = client.get("/api/nivell/999")

    assert resposta.status_code == 404


def test_puntuacio_retorna_valor_calculat(client):
    dades_partida = {
        "obres_recollides": 3,
        "total_obres": 5,
        "temps_segons": 40,
    }

    resposta = client.post("/api/puntuacio", json=dades_partida)

    assert resposta.status_code == 200
    dades = resposta.get_json()
    assert dades["puntuacio"] == calcular_puntuacio(3, 5, 40)
    assert dades["puntuacio"] == 380


def test_puntuacio_requereix_camps_obligatoris(client):
    resposta = client.post("/api/puntuacio", json={"obres_recollides": 1})

    assert resposta.status_code == 400


def test_puntuacio_rebutja_obres_superiors_al_total(client):
    resposta = client.post(
        "/api/puntuacio",
        json={"obres_recollides": 6, "total_obres": 5, "temps_segons": 10},
    )

    assert resposta.status_code == 400


def test_puntuacio_rebutja_valors_negatius(client):
    resposta = client.post(
        "/api/puntuacio",
        json={"obres_recollides": 0, "total_obres": 5, "temps_segons": -1},
    )

    assert resposta.status_code == 400


def test_calcular_puntuacio_sense_bonus_de_temps():
    assert calcular_puntuacio(5, 5, 300) == 500
