import pytest
from django.contrib.auth.tokens import default_token_generator
from django.test import Client
from django.utils.encoding import force_bytes
from django.utils.http import urlsafe_base64_encode

EMAIL = "pierre@exemple.fr"
MOT_DE_PASSE = "motdepasse"


@pytest.fixture
def utilisateur(django_user_model):
    return django_user_model.objects.create_user(
        email=EMAIL,
        first_name="Pierre",
        last_name="Dupont",
        password=MOT_DE_PASSE,
    )


def se_connecter(client):
    client.post(
        "/api/token/",
        {"email": EMAIL, "password": MOT_DE_PASSE},
        content_type="application/json",
    )
    return client.cookies["sectio_refresh"].value


def rafraichir_avec(refresh):
    client = Client()
    client.cookies["sectio_refresh"] = refresh
    return client.post("/api/token/refresh/")


@pytest.mark.django_db
def test_refresh_refuse_apres_deconnexion(client, utilisateur):
    refresh = se_connecter(client)
    client.post("/api/deconnexion/")

    assert rafraichir_avec(refresh).status_code == 401


@pytest.mark.django_db
def test_ancien_refresh_refuse_apres_rotation(client, utilisateur):
    ancien = se_connecter(client)
    assert rafraichir_avec(ancien).status_code == 204

    assert rafraichir_avec(ancien).status_code == 401


@pytest.mark.django_db
def test_reinitialisation_revoque_les_sessions(client, utilisateur):
    refresh = se_connecter(client)

    reponse = Client().post(
        "/api/reinitialiser-mot-de-passe/",
        {
            "uid": urlsafe_base64_encode(force_bytes(utilisateur.pk)),
            "token": default_token_generator.make_token(utilisateur),
            "new_password": "nouveau-mot-de-passe-de-test",
        },
        content_type="application/json",
    )
    assert reponse.status_code == 200

    assert rafraichir_avec(refresh).status_code == 401


@pytest.mark.django_db
def test_requete_sans_jeton_csrf_refusee(utilisateur):
    client = Client(enforce_csrf_checks=True)
    se_connecter(client)

    reponse = client.post(
        "/api/projets/",
        {"nom": "Forgé", "classe_exposition": "XC1"},
        content_type="application/json",
    )

    assert reponse.status_code == 403


@pytest.mark.django_db
def test_requete_avec_jeton_csrf_acceptee(utilisateur):
    client = Client(enforce_csrf_checks=True)
    se_connecter(client)

    reponse = client.post(
        "/api/projets/",
        {"nom": "Légitime", "classe_exposition": "XC1"},
        content_type="application/json",
        HTTP_X_CSRFTOKEN=client.cookies["csrftoken"].value,
    )

    assert reponse.status_code == 201
