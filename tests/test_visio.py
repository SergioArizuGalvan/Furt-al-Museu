import pytest


@pytest.fixture(scope="module")
def resultats(executar_cas):
    return executar_cas("visio.test.js")


def test_el_con_de_visio_cobre_les_caselles_detectables_gs09(resultats):
    assert resultats["caselles"] == [
        "1,1",
        "1,2",
        "2,3",
        "3,3",
        "4,3",
        "5,3",
    ]
    assert resultats["totesDetectables"] is True


def test_el_con_de_visio_es_bloqueja_amb_murs_i_no_es_diagonal(resultats):
    assert resultats["teMur"] is False
    assert resultats["teDiagonal"] is False


def test_el_con_de_visio_respecta_el_rang(resultats):
    assert resultats["rang2"] == ["1,2", "1,3", "2,1", "3,1"]


def test_es_dibuixen_les_caselles_del_con_gs09(resultats):
    assert resultats["dibuix"]["caselles"] == 6
    assert resultats["dibuix"]["fillRects"] == 6
    assert resultats["dibuix"]["primera"] == {
        "tipus": "fillRect",
        "x": 20,
        "y": 30,
        "amplada": 10,
        "alcada": 10,
    }
    assert resultats["dibuix"]["primeraCrida"] == "save"
    assert resultats["dibuix"]["ultimaCrida"] == "restore"
