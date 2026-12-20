import random

from econpipe import fixtures
from econpipe.charts import Renderer, thumbnail_image
from econpipe.stories import ranking


def _story():
    ds, pop, _ = fixtures.build()
    return ranking(ds["synthetic:gdp"], pop, 5e6, random.Random(1), 1990)


def test_ranking_story_shape():
    st = _story()
    kinds = [s["chart"]["type"] for s in st.scenes]
    assert st.format == "ranking"
    assert kinds.count("race") == 3 and kinds.count("bars") == 2
    assert len(st.scenes) >= 7
    ids = {f["id"] for f in st.facts}
    assert all(set(s["facts"]) <= ids for s in st.scenes)
    final = [s["chart"] for s in st.scenes if s["chart"]["type"] == "bars"][-1]
    vals = [it["value"] for it in final["items"]]
    assert vals == sorted(vals, reverse=True)


def test_ranking_charts_render():
    st = _story()
    race = next(s["chart"] for s in st.scenes if s["chart"]["type"] == "race")
    bars = [s["chart"] for s in st.scenes if s["chart"]["type"] == "bars"][-1]
    for w, h in ((640, 360), (360, 640)):
        r = Renderer(w, h, "Test")
        for p in (0.0, 0.37, 1.0):
            assert r.draw(race, p).shape == (h, w, 3)
        assert r.draw(bars, 0.5).shape == (h, w, 3)
    assert thumbnail_image(bars, "TOP TEST", "Test", width=640, height=360).shape == (360, 640, 3)
