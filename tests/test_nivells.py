import pytest

from app import app


@pytest.fixture
def client():
    app.config.update(TESTING=True)
    with app.test_client() as client:
        yield client


def test_el_llistat_inclou_els_tres_nivells(client):
    resposta = client.get("/api/nivells")

    assert resposta.status_code == 200
    nivells = resposta.get_json()
    assert [nivell["id"] for nivell in nivells] == [1, 2, 3]
    assert all(nivell["nom"] for nivell in nivells)
    assert all(nivell["parametres"] for nivell in nivells)


def test_la_dificultat_creix_entre_nivells_gs11(client):
    nivells = client.get("/api/nivells").get_json()

    dificultats = [nivell["dificultat"] for nivell in nivells]
    rangs = [nivell["parametres"]["rang_deteccio"] for nivell in nivells]
    intervals = [
        nivell["parametres"]["interval_vigilants_ms"] for nivell in nivells
    ]
    monedes = [nivell["parametres"]["monedes"] for nivell in nivells]

    assert dificultats == [1, 2, 3]
    assert rangs == sorted(rangs) and len(set(rangs)) == 3
    assert intervals == sorted(intervals, reverse=True)
    assert len(set(intervals)) == 3
    assert monedes == sorted(monedes, reverse=True)


def test_cada_nivell_es_carrega_amb_una_graella_valida(client):
    for nivell_id in (1, 2, 3):
        resposta = client.get(f"/api/nivell/{nivell_id}")

        assert resposta.status_code == 200
        dades = resposta.get_json()
        assert dades["id"] == nivell_id
        assert dades["dificultat"] == nivell_id
        assert len(dades["mapa"]) == dades["alt"]
        assert all(len(fila) == dades["ample"] for fila in dades["mapa"])
        assert len(dades["obres"]) >= 5
        assert len(dades["vigilants"]) >= 2


def test_els_nivells_tenen_mes_reptes_a_mesura_que_avancen(client):
    dades = [
        client.get(f"/api/nivell/{nivell_id}").get_json()
        for nivell_id in (1, 2, 3)
    ]

    assert [len(nivell["obres"]) for nivell in dades] == [5, 6, 7]
    assert [len(nivell["vigilants"]) for nivell in dades] == [2, 3, 4]
    assert dades[0]["ample"] < dades[1]["ample"] < dades[2]["ample"]
    assert dades[0]["alt"] < dades[1]["alt"] < dades[2]["alt"]
