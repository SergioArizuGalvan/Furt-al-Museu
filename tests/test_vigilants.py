import pytest


@pytest.fixture(scope="module")
def resultats(executar_cas):
    return executar_cas("vigilants.test.js")


def test_estat_inicial_i_patrulla(resultats):
    assert resultats["estatInicial"] == "PATRULLA"
    assert resultats["desplacamentPatrulla"] == {"x": 3, "y": 1}
    assert resultats["estatPatrulla"] == "PATRULLA"


def test_deteccio_per_proximitat_i_visio(resultats):
    assert resultats["detecta"] is True
    assert resultats["visioLliure"] is True
    assert resultats["visioBloquejada"] is False


def test_transicio_a_persecucio_gs04(resultats):
    assert resultats["estatPersecucio"] == "PERSECUCIÓ"
    assert resultats["posicioPersecucio"] == {"x": 2, "y": 1}


def test_perdua_del_jugador_activa_sospita(resultats):
    assert resultats["estatPerdua"] == "SOSPITA"
    assert resultats["objectiuPerdua"] == {"x": 5, "y": 1}


def test_constants_estats_vigilant(resultats):
    assert resultats["constants"] == {
        "patrulla": "PATRULLA",
        "persecucio": "PERSECUCIÓ",
    }
