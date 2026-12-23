import pytest

from calculs.models import Calcul
from projets.models import Batiment, Niveau, Poteau, Projet, TypePoteau


@pytest.fixture
def utilisateur(django_user_model):
    return django_user_model.objects.create_user(
        email="pierre@exemple.fr",
        first_name="Pierre",
        last_name="Dupont",
        password="motdepasse",
    )


@pytest.fixture
def autre_utilisateur(django_user_model):
    return django_user_model.objects.create_user(
        email="marie@exemple.fr",
        first_name="Marie",
        last_name="Lefebvre",
        password="motdepasse",
    )


@pytest.fixture
def projet(utilisateur):
    projet = Projet.objects.create(nom="Résidence Garonne", classe_exposition="XC1")
    projet.membres.add(utilisateur)
    return projet


@pytest.fixture
def niveau(projet):
    batiment = Batiment.objects.create(projet=projet, nom="Bâtiment A")
    return Niveau.objects.create(batiment=batiment, nom="R+1")


def ligne_poteau(niveau, repere):
    return {
        "niveau": niveau.pk,
        "repere": repere,
        "type_section": "rectangulaire",
        "b": 0.30,
        "h": 0.30,
        "L0": 3.0,
        "d_prime": 0.035,
        "G": 1209.0,
        "Q": 200.0,
    }


@pytest.fixture
def poteau(niveau):
    return Poteau.objects.create(
        niveau=niveau,
        repere="P1",
        type_section="rectangulaire",
        b=0.30,
        h=0.30,
        L0=2.83,
        d_prime=0.035,
        G=1209.0,
        Q=200.0,
    )


@pytest.mark.django_db
def test_creation_batiment_herite_des_hypotheses(client, utilisateur, projet):
    client.force_login(utilisateur)

    reponse = client.post(
        "/api/batiments/",
        {"nom": "Bâtiment A", "projet": projet.pk},
        content_type="application/json",
    )

    assert reponse.status_code == 201
    assert reponse.json()["fck"] == projet.fck
    assert reponse.json()["classe_exposition"] == "XC1"


@pytest.mark.django_db
def test_creation_refusee_sur_un_projet_etranger(
    client, utilisateur, autre_utilisateur
):
    projet_etranger = Projet.objects.create(nom="Privé", classe_exposition="XC1")
    projet_etranger.membres.add(autre_utilisateur)

    client.force_login(utilisateur)
    reponse = client.post(
        "/api/batiments/",
        {"nom": "Intrus", "projet": projet_etranger.pk},
        content_type="application/json",
    )

    assert reponse.status_code == 400
    assert Batiment.objects.count() == 0


@pytest.mark.django_db
def test_nom_de_niveau_en_double_refuse(client, utilisateur, niveau):
    client.force_login(utilisateur)

    reponse = client.post(
        "/api/niveaux/",
        {"nom": niveau.nom, "batiment": niveau.batiment.pk},
        content_type="application/json",
    )

    assert reponse.status_code == 400
    assert Niveau.objects.count() == 1


@pytest.mark.django_db
def test_meme_nom_de_niveau_dans_deux_batiments_accepte(
    client, utilisateur, projet, niveau
):
    autre_batiment = Batiment.objects.create(projet=projet, nom="Bâtiment B")

    client.force_login(utilisateur)
    reponse = client.post(
        "/api/niveaux/",
        {"nom": niveau.nom, "batiment": autre_batiment.pk},
        content_type="application/json",
    )

    assert reponse.status_code == 201


@pytest.mark.django_db
def test_detail_projet_contient_ses_batiments(client, utilisateur, projet):
    Batiment.objects.create(projet=projet, nom="Bâtiment A")

    client.force_login(utilisateur)
    reponse = client.get(f"/api/projets/{projet.pk}/")

    assert reponse.status_code == 200
    assert len(reponse.json()["batiments"]) == 1


@pytest.mark.django_db
def test_detail_projet_contient_niveaux(client, utilisateur, projet, niveau):
    client.force_login(utilisateur)
    reponse = client.get(f"/api/projets/{projet.pk}/")
    assert reponse.status_code == 200

    niveaux = reponse.json()["batiments"][0]["niveaux"]

    assert len(niveaux) == 1
    assert niveaux[0]["nom"] == niveau.nom


@pytest.mark.django_db
def test_detail_niveau_contient_fil_ariane(client, utilisateur, projet, niveau):
    client.force_login(utilisateur)
    reponse = client.get(f"/api/niveaux/{niveau.pk}/")
    assert reponse.status_code == 200

    donnees = reponse.json()

    assert donnees["batiment_nom"] == "Bâtiment A"
    assert donnees["projet"] == projet.pk
    assert donnees["projet_nom"] == "Résidence Garonne"


@pytest.mark.django_db
def test_filtrage_par_parametre(client, utilisateur, projet):
    batiment = Batiment.objects.create(projet=projet, nom="Bâtiment A")
    Niveau.objects.create(batiment=batiment, nom="R+1")

    autre = Batiment.objects.create(projet=projet, nom="Bâtiment B")
    Niveau.objects.create(batiment=autre, nom="R+2")

    client.force_login(utilisateur)
    reponse = client.get(f"/api/niveaux/?batiment={batiment.pk}")

    assert reponse.json()["count"] == 1


@pytest.mark.django_db
def test_poteau_rectangulaire_sans_dimensions_refuse(client, utilisateur, projet):
    batiment = Batiment.objects.create(projet=projet, nom="Bâtiment A")
    niveau = Niveau.objects.create(batiment=batiment, nom="R+1")

    client.force_login(utilisateur)
    reponse = client.post(
        "/api/poteaux/",
        {
            "niveau": niveau.pk,
            "repere": "P1",
            "type_section": "rectangulaire",
            "L0": 3.0,
            "d_prime": 0.035,
            "G": 1209.0,
            "Q": 200.0,
        },
        content_type="application/json",
    )

    assert reponse.status_code == 400


@pytest.mark.django_db
def test_creation_en_lot(client, utilisateur, niveau):
    client.force_login(utilisateur)

    reponse = client.post(
        "/api/poteaux/",
        [ligne_poteau(niveau, "P1"), ligne_poteau(niveau, "P2")],
        content_type="application/json",
    )

    assert reponse.status_code == 201
    assert Poteau.objects.count() == 2


@pytest.mark.django_db
def test_lot_atomique_rien_enregistre_si_une_ligne_invalide(
    client, utilisateur, niveau
):
    client.force_login(utilisateur)

    invalide = ligne_poteau(niveau, "P2")
    invalide["b"] = None  # rectangulaire sans b

    reponse = client.post(
        "/api/poteaux/",
        [ligne_poteau(niveau, "P1"), invalide],
        content_type="application/json",
    )

    assert reponse.status_code == 400
    assert Poteau.objects.count() == 0
    assert "1" in reponse.json()  # la seconde ligne est en faute
    assert "0" not in reponse.json()  # la première ne l'est pas


@pytest.mark.django_db
def test_lot_herite_des_hypotheses(client, utilisateur, niveau):
    client.force_login(utilisateur)

    client.post(
        "/api/poteaux/",
        [ligne_poteau(niveau, "P1"), ligne_poteau(niveau, "P2")],
        content_type="application/json",
    )

    for poteau in Poteau.objects.all():
        assert poteau.fck == niveau.fck
        assert poteau.classe_exposition == niveau.classe_exposition


@pytest.mark.django_db
def test_repere_en_double_dans_le_lot_refuse(client, utilisateur, niveau):
    client.force_login(utilisateur)

    reponse = client.post(
        "/api/poteaux/",
        [ligne_poteau(niveau, "P1"), ligne_poteau(niveau, "P1")],
        content_type="application/json",
    )

    assert reponse.status_code == 400
    assert Poteau.objects.count() == 0


@pytest.mark.django_db
def test_repere_en_double_avec_la_base_refuse(client, utilisateur, niveau):
    client.force_login(utilisateur)
    client.post(
        "/api/poteaux/",
        [ligne_poteau(niveau, "P1")],
        content_type="application/json",
    )

    reponse = client.post(
        "/api/poteaux/",
        [ligne_poteau(niveau, "P1")],
        content_type="application/json",
    )

    assert reponse.status_code == 400
    assert Poteau.objects.count() == 1


@pytest.mark.django_db
def test_meme_repere_dans_deux_niveaux_accepte(client, utilisateur, niveau):
    autre_niveau = Niveau.objects.create(batiment=niveau.batiment, nom="R+2")

    client.force_login(utilisateur)
    reponse = client.post(
        "/api/poteaux/",
        [ligne_poteau(niveau, "P1"), ligne_poteau(autre_niveau, "P1")],
        content_type="application/json",
    )

    assert reponse.status_code == 201
    assert Poteau.objects.count() == 2


@pytest.mark.django_db
def test_route_calculer_poteau_supprimee(client, utilisateur, poteau):
    """Le calcul se lance uniquement par niveau."""
    client.force_login(utilisateur)

    reponse = client.post(f"/api/poteaux/{poteau.pk}/calculer/")

    assert reponse.status_code == 404
    assert Calcul.objects.count() == 0


@pytest.mark.django_db
def test_recalcul_de_niveau_reutilise_le_type(client, utilisateur, poteau):
    client.force_login(utilisateur)
    client.post(f"/api/niveaux/{poteau.niveau_id}/calculer/")
    client.post(f"/api/niveaux/{poteau.niveau_id}/calculer/")

    assert TypePoteau.objects.count() == 1
    assert Calcul.objects.count() == 2  # historisé, pas écrasé


@pytest.mark.django_db
def test_poteau_hors_domaine_signale_en_echec(client, utilisateur, poteau):
    poteau.L0 = 30.0  # λ très au-delà de 120
    poteau.save()

    client.force_login(utilisateur)
    reponse = client.post(f"/api/niveaux/{poteau.niveau_id}/calculer/")

    assert reponse.status_code == 201
    assert [e["reference"] for e in reponse.json()["echecs"]] == [str(poteau.pk)]
    assert Calcul.objects.count() == 0


@pytest.mark.django_db
def test_calcul_sur_niveau_etranger_renvoie_404(client, autre_utilisateur, poteau):
    client.force_login(autre_utilisateur)
    reponse = client.post(f"/api/niveaux/{poteau.niveau_id}/calculer/")

    assert reponse.status_code == 404
    assert Calcul.objects.count() == 0


@pytest.mark.django_db
def test_calcul_de_niveau_cree_des_types(client, utilisateur, niveau):
    for repere in ["P1", "P2", "P3"]:
        Poteau.objects.create(
            niveau=niveau,
            repere=repere,
            type_section="rectangulaire",
            b=0.30,
            h=0.30,
            L0=2.83,
            d_prime=0.035,
            G=1209.0 if repere != "P3" else 400.0,
            Q=200.0,
        )

    client.force_login(utilisateur)
    reponse = client.post(f"/api/niveaux/{niveau.pk}/calculer/")

    assert reponse.status_code == 201
    assert len(reponse.json()["types"]) >= 1


@pytest.mark.django_db
def test_tous_les_poteaux_recoivent_un_type(client, utilisateur, niveau):
    for repere, charge in [("P1", 1209.0), ("P2", 1209.0), ("P3", 400.0)]:
        Poteau.objects.create(
            niveau=niveau,
            repere=repere,
            type_section="rectangulaire",
            b=0.30,
            h=0.30,
            L0=2.83,
            d_prime=0.035,
            G=charge,
            Q=200.0,
        )

    client.force_login(utilisateur)
    client.post(f"/api/niveaux/{niveau.pk}/calculer/")

    for poteau in Poteau.objects.filter(niveau=niveau):
        assert poteau.type_poteau is not None


@pytest.mark.django_db
def test_patch_partiel_refuse_de_vider_une_dimension(client, utilisateur, niveau):
    poteau = Poteau.objects.create(
        niveau=niveau,
        repere="P1",
        type_section="rectangulaire",
        b=0.30,
        h=0.30,
        L0=2.83,
        d_prime=0.035,
        G=1209.0,
        Q=200.0,
    )

    client.force_login(utilisateur)
    reponse = client.patch(
        f"/api/poteaux/{poteau.pk}/",
        {"b": None},
        content_type="application/json",
    )

    assert reponse.status_code == 400


@pytest.mark.django_db
@pytest.mark.parametrize(
    "champ, valeur",
    [
        ("b", 0),
        ("b", -0.3),
        ("h", 0),
        ("diametre", 0),
        ("L0", 0),
        ("d_prime", 0),
        ("G", -500),
        ("Q", -1),
    ],
)
def test_valeur_impossible_refusee(client, utilisateur, niveau, champ, valeur):
    client.force_login(utilisateur)
    reponse = client.post(
        "/api/poteaux/",
        {**ligne_poteau(niveau, "P1"), champ: valeur},
        content_type="application/json",
    )

    assert reponse.status_code == 400
    assert list(reponse.json()) == [champ]
    assert Poteau.objects.count() == 0


@pytest.mark.django_db
def test_charges_toutes_deux_nulles_refusees(client, utilisateur, niveau):
    client.force_login(utilisateur)
    reponse = client.post(
        "/api/poteaux/",
        {**ligne_poteau(niveau, "P1"), "G": 0, "Q": 0},
        content_type="application/json",
    )

    assert reponse.status_code == 400
    assert list(reponse.json()) == ["G"]


@pytest.mark.django_db
def test_patch_annulant_la_derniere_charge_refuse(client, utilisateur, poteau):
    poteau.Q = 0
    poteau.save()

    client.force_login(utilisateur)
    reponse = client.patch(
        f"/api/poteaux/{poteau.pk}/", {"G": 0}, content_type="application/json"
    )

    assert reponse.status_code == 400


@pytest.mark.django_db
def test_poteau_invalide_deja_en_base_signale_en_echec(client, utilisateur, poteau):
    poteau.b = 0
    poteau.save()

    client.force_login(utilisateur)
    reponse = client.post(f"/api/niveaux/{poteau.niveau_id}/calculer/")

    assert reponse.status_code == 201
    assert len(reponse.json()["echecs"]) == 1
