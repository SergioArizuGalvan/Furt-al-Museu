import pytest


@pytest.fixture(scope="module")
def resultats(executar_cas):
    return executar_cas("moviment.test.js")


def test_moviment_amb_fletxes(resultats):
    assert resultats["movimentDreta"] == {"x": 2, "y": 1}


def test_moviment_amb_wasd(resultats):
    assert resultats["movimentD"] == {"x": 2, "y": 1}
    assert resultats["movimentAmunt"] == {"x": 1, "y": 1}
    assert resultats["movimentAvall"] == {"x": 1, "y": 2}
    assert resultats["movimentEsquerra"] == {"x": 1, "y": 1}


def test_colisio_amb_paret_dreta_gs01(resultats):
    assert resultats["colisioDreta"] == {"x": 3, "y": 2}
    assert resultats["colisioD"] == {"x": 3, "y": 2}


def test_colisio_amb_limits_del_mapa(resultats):
    assert resultats["foraDelMapa"] == {"x": 0, "y": 0}
    assert resultats["colisioAvall"] == {"x": 1, "y": 3}


def test_helpers_de_mapa(resultats):
    assert resultats["paret"] is True
    assert resultats["transitable"] is False
