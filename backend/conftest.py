import pytest
from django.core.cache import cache


@pytest.fixture(autouse=True)
def vider_le_cache():
    # Les compteurs de throttling vivent dans le cache : sans ce vidage, ils
    # s'accumulent d'un test à l'autre et finissent en 429.
    cache.clear()
