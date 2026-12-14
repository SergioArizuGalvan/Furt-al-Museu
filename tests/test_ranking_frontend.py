import pytest


@pytest.fixture(scope="module")
def resultats(executar_cas):
    return executar_cas("ranking.test.js")


def test_constants_de_ranking(resultats):
    assert resultats["constants"] == {"maxEntrades": 10, "nomMaxim": 20}


def test_normalitzacio_i_validacio_de_nom(resultats):
    assert resultats["normalitzacioNom"] == "Nom"
    assert resultats["nomValid"] is True
    assert resultats["nomBuitInvalid"] is False
    assert resultats["nomLlargInvalid"] is False


def test_validacio_de_puntuacio(resultats):
    assert resultats["puntuacioValida"] == 0
    assert resultats["puntuacioNegativa"] is None
    assert resultats["puntuacioDecimal"] is None


def test_validacio_dentrada_completa(resultats):
    assert resultats["entradaValida"] == {
        "valid": True,
        "errors": [],
        "valor": {"nom": "Laia", "puntuacio": 450},
    }
    assert len(resultats["entradaNomLlargErrors"]) == 1
    assert len(resultats["entradaPuntuacioInvalidaErrors"]) == 1
    assert len(resultats["entradaPuntuacioDecimalErrors"]) == 1


def test_format_i_ordenacio_del_ranking_gs17(resultats):
    assert resultats["ordenat"] == [
        {"nom": "Laia", "puntuacio": 450},
        {"nom": "Marta", "puntuacio": 300},
        {"nom": "Biel", "puntuacio": 200},
    ]
    assert resultats["formatEntrada"] == {
        "posicio": 1,
        "nom": "Pau",
        "puntuacio": 120,
    }
    assert resultats["formatEntradaInvalida"] is None
    assert resultats["ranking"] == [
        {"posicio": 1, "nom": "Laia", "puntuacio": 450},
        {"posicio": 2, "nom": "Marta", "puntuacio": 300},
        {"posicio": 3, "nom": "Biel", "puntuacio": 200},
        {"posicio": 4, "nom": "Pau", "puntuacio": 200},
    ]


def test_limita_a_deu_entrades_i_gestiona_entrada_invalida(resultats):
    assert resultats["rankingLlargLongitud"] == 10
    assert resultats["rankingLlargPrimer"] == {
        "posicio": 1,
        "nom": "J12",
        "puntuacio": 120,
    }
    assert resultats["rankingLlargUltim"] == {
        "posicio": 10,
        "nom": "J3",
        "puntuacio": 30,
    }
    assert resultats["noArray"] == []
