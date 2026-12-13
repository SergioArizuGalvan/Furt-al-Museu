import json

import pytest

from app import app


@pytest.fixture
def client(tmp_path):
    ruta_anterior = app.config.get("RANKING_FILE")
    app.config.update(
        TESTING=True,
        RANKING_FILE=str(tmp_path / "ranking.json"),
    )
    with app.test_client() as client:
        yield client
    app.config["RANKING_FILE"] = ruta_anterior


def test_ranking_buit_retorna_llista_buida(client):
    resposta = client.get("/api/ranking")

    assert resposta.status_code == 200
    assert resposta.get_json() == []


def test_registrar_i_consultar_puntuacio(client):
    resposta = client.post(
        "/api/ranking",
        json={"nom": "Laia", "puntuacio": 450},
    )

    assert resposta.status_code == 201
    dades = resposta.get_json()
    assert dades["entrada"]["nom"] == "Laia"
    assert dades["entrada"]["puntuacio"] == 450
    assert dades["entrada"]["data"]
    assert dades["ranking"] == [dades["entrada"]]

    consulta = client.get("/api/ranking")
    assert consulta.status_code == 200
    assert consulta.get_json() == [dades["entrada"]]


def test_el_ranking_es_persistent_entre_clients(client):
    client.post("/api/ranking", json={"nom": "Biel", "puntuacio": 300})

    with app.test_client() as altre_client:
        resposta = altre_client.get("/api/ranking")

    assert resposta.status_code == 200
    assert resposta.get_json()[0]["nom"] == "Biel"


def test_el_ranking_desa_nomes_les_deu_millors_puntuacions_gs13(client):
    for puntuacio in range(100, 1300, 100):
        resposta = client.post(
            "/api/ranking",
            json={"nom": f"Jugador {puntuacio}", "puntuacio": puntuacio},
        )
        assert resposta.status_code == 201

    ranking = client.get("/api/ranking").get_json()

    assert len(ranking) == 10
    assert [entrada["puntuacio"] for entrada in ranking] == list(
        range(1200, 200, -100)
    )
    with open(app.config["RANKING_FILE"], encoding="utf-8") as fitxer:
        assert len(json.load(fitxer)) == 10


def test_el_nom_es_normalitza(client):
    resposta = client.post(
        "/api/ranking",
        json={"nom": "  Anna  ", "puntuacio": 500},
    )

    assert resposta.status_code == 201
    assert resposta.get_json()["entrada"]["nom"] == "Anna"


@pytest.mark.parametrize(
    "dades",
    [
        {},
        {"nom": "", "puntuacio": 10},
        {"nom": "   ", "puntuacio": 10},
        {"nom": "x" * 21, "puntuacio": 10},
        {"nom": "Anna"},
        {"nom": "Anna", "puntuacio": -1},
        {"nom": "Anna", "puntuacio": "10"},
        {"nom": "Anna", "puntuacio": True},
    ],
)
def test_validacio_de_les_entrades_del_ranking(client, dades):
    resposta = client.post("/api/ranking", json=dades)

    assert resposta.status_code == 400


def test_ranking_corrupt_es_tracta_com_a_buit(client):
    with open(app.config["RANKING_FILE"], "w", encoding="utf-8") as fitxer:
        fitxer.write("{aixo no es json")

    resposta = client.get("/api/ranking")

    assert resposta.status_code == 200
    assert resposta.get_json() == []


def test_alias_de_ranking_en_catala(client):
    resposta = client.post(
        "/api/ranquing",
        json={"nom": "Pau", "puntuacio": 275},
    )

    assert resposta.status_code == 201
    assert client.get("/api/ranquing").get_json()[0]["nom"] == "Pau"
    assert client.get("/api/ranking").get_json()[0]["nom"] == "Pau"
