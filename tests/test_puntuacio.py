import pytest

from app import app


@pytest.fixture(scope="module")
def resultats(executar_cas):
    return executar_cas("puntuacio.test.js")


@pytest.fixture
def client():
    app.config.update(TESTING=True)
    with app.test_client() as client:
        yield client


def test_constants_de_puntuacio(resultats):
    assert resultats["constants"] == {
        "puntsPerObra": 100,
        "tempsMaximBonus": 120,
        "penalitzacioPerDeteccio": 50,
    }


def test_bonus_de_temps_i_penalitzacio_per_deteccio(resultats):
    assert resultats["puntuacioBase"] == 380
    assert resultats["ambDuesDeteccions"] == 280
    assert resultats["senseBonusDeTemps"] == 450


def test_la_puntuacio_no_baixa_de_zero(resultats):
    assert resultats["penalitzacioSuperaElsPunts"] == 0


def test_el_hud_mostra_els_punts_amb_penalitzacio(resultats):
    assert resultats["hud"] == {
        "obres": "3/5",
        "temps": "00:40",
        "punts": 280,
        "monedes": "2",
    }


def test_api_aplica_bonus_i_penalitzacio_gs12(client):
    resposta = client.post(
        "/api/puntuacio",
        json={
            "obres_recollides": 3,
            "total_obres": 5,
            "temps_segons": 40,
            "deteccions": 2,
        },
    )

    assert resposta.status_code == 200
    dades = resposta.get_json()
    assert dades["deteccions"] == 2
    assert dades["bonus_temps"] == 80
    assert dades["penalitzacio"] == 100
    assert dades["puntuacio"] == 280


def test_api_sense_deteccions_mante_la_compatibilitat(client):
    resposta = client.post(
        "/api/puntuacio",
        json={
            "obres_recollides": 3,
            "total_obres": 5,
            "temps_segons": 40,
        },
    )

    assert resposta.status_code == 200
    dades = resposta.get_json()
    assert dades["deteccions"] == 0
    assert dades["penalitzacio"] == 0
    assert dades["puntuacio"] == 380


def test_api_rebutja_deteccions_negatives(client):
    resposta = client.post(
        "/api/puntuacio",
        json={
            "obres_recollides": 3,
            "total_obres": 5,
            "temps_segons": 40,
            "deteccions": -1,
        },
    )

    assert resposta.status_code == 400


def test_api_rebutja_deteccions_no_enteres(client):
    resposta = client.post(
        "/api/puntuacio",
        json={
            "obres_recollides": 3,
            "total_obres": 5,
            "temps_segons": 40,
            "deteccions": 1.5,
        },
    )

    assert resposta.status_code == 400
