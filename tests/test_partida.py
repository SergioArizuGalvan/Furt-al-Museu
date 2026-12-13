import pytest


@pytest.fixture(scope="module")
def resultats(executar_cas):
    return executar_cas("partida.test.js")


def test_recollida_dobres(resultats):
    assert resultats["obresPendentsPrimera"] == ["obra_2"]
    assert resultats["obresPendentsSegona"] == 0


def test_estat_inicial_jugant(resultats):
    assert resultats["estatInicial"] == "JUGANT"


def test_victoria_amb_obres_i_sortida_gs02(resultats):
    assert resultats["victoria"] == "VICTORIA"
    assert resultats["senseVictoriaForaSortida"] == "JUGANT"
    assert resultats["senseVictoriaAmbObres"] == "JUGANT"


def test_derrota_per_contacte_gs03(resultats):
    assert resultats["derrota"] == "DERROTA"
    assert resultats["prioritatDerrota"] == "DERROTA"


def test_comptatge_de_deteccions(resultats):
    assert resultats["deteccions"] == {
        "nova": 1,
        "mantinguda": 0,
        "senseDeteccio": 0,
        "multiple": 2,
    }


def test_constants_estat_partida(resultats):
    assert resultats["constants"] == {
        "jugant": "JUGANT",
        "victoria": "VICTORIA",
        "derrota": "DERROTA",
    }
