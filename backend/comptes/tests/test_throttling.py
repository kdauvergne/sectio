import pytest

EMAIL = "pierre@exemple.fr"


@pytest.fixture
def utilisateur(django_user_model):
    return django_user_model.objects.create_user(
        email=EMAIL,
        first_name="Pierre",
        last_name="Dupont",
        password="motdepasse",
    )


def tenter_connexion(client, **en_tetes):
    return client.post(
        "/api/token/",
        {"email": EMAIL, "password": "mauvais"},
        content_type="application/json",
        **en_tetes,
    )


@pytest.mark.django_db
def test_connexion_limitee(client, utilisateur):
    for _ in range(10):
        assert tenter_connexion(client).status_code == 401

    assert tenter_connexion(client).status_code == 429


@pytest.mark.django_db
def test_x_forwarded_for_ne_contourne_pas_la_limite(client, utilisateur):
    for i in range(10):
        tenter_connexion(client, HTTP_X_FORWARDED_FOR=f"203.0.113.{i}")

    reponse = tenter_connexion(client, HTTP_X_FORWARDED_FOR="203.0.113.99")

    assert reponse.status_code == 429


@pytest.mark.django_db
def test_inscription_limitee(client):
    for i in range(5):
        reponse = client.post(
            "/api/inscription/",
            {
                "email": f"compte{i}@exemple.fr",
                "first_name": "Camille",
                "last_name": "Martin",
                "password": "un-mot-de-passe-de-test",
            },
            content_type="application/json",
        )
        assert reponse.status_code == 201

    reponse = client.post(
        "/api/inscription/",
        {
            "email": "compte5@exemple.fr",
            "first_name": "Camille",
            "last_name": "Martin",
            "password": "un-mot-de-passe-de-test",
        },
        content_type="application/json",
    )
    assert reponse.status_code == 429


@pytest.mark.django_db
def test_demande_reinitialisation_limitee(client, utilisateur):
    def demander():
        return client.post(
            "/api/mot-de-passe-oublie/",
            {"email": EMAIL},
            content_type="application/json",
        )

    for _ in range(5):
        assert demander().status_code == 200

    assert demander().status_code == 429
