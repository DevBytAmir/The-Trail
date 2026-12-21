import json
import threading
from stat import S_IMODE

import pytest

RUN = {"name": "Ada", "score": 1200, "time": "4:05", "difficulty": "Easy", "casesSolved": 1}


def test_starts_empty_and_stores_a_run(client):
    assert client.get("/api/leaderboard").get_json()["leaderboard"] == []
    res = client.post("/api/leaderboard", json=RUN)
    assert res.status_code == 201
    body = res.get_json()
    assert body["personalBest"] is True
    entry = client.get("/api/leaderboard").get_json()["leaderboard"][0]
    assert entry["name"] == "Ada" and entry["score"] == 1200 and entry["date"]


def test_keeps_only_the_best_run_per_player(client):
    client.post("/api/leaderboard", json=RUN)
    worse = client.post("/api/leaderboard", json={**RUN, "name": "ada", "score": 900}).get_json()
    assert worse["personalBest"] is False
    better = client.post("/api/leaderboard", json={**RUN, "score": 1500}).get_json()
    assert better["personalBest"] is True
    board = client.get("/api/leaderboard").get_json()["leaderboard"]
    assert [(e["name"], e["score"]) for e in board] == [("Ada", 1500)]


def test_same_score_faster_time_wins(client):
    client.post("/api/leaderboard", json=RUN)
    assert client.post("/api/leaderboard", json={**RUN, "time": "3:59"}).get_json()["personalBest"]


def test_rejects_bad_runs(client):
    for bad in (
        {**RUN, "name": ""},
        {**RUN, "name": "x" * 21},
        {**RUN, "name": "<script>"},
        {**RUN, "score": -1},
        {**RUN, "score": True},
        {**RUN, "score": 10**9},
        {**RUN, "time": "four minutes"},
        {**RUN, "difficulty": "Impossible"},
        {**RUN, "achievements": ["x" * 40]},
    ):
        assert client.post("/api/leaderboard", json=bad).status_code == 400, bad
    assert client.post("/api/leaderboard", data="not json").status_code == 400


def test_no_endpoint_edits_or_deletes_entries(client):
    client.post("/api/leaderboard", json=RUN)
    assert client.delete("/api/leaderboard/name/Ada").status_code in (404, 405)
    assert client.put("/api/leaderboard/Ada", json={"score": 0}).status_code in (404, 405)


def test_concurrent_submissions_are_all_kept(client, settings):
    def submit(i):
        client.post("/api/leaderboard", json={**RUN, "name": f"P{i}", "score": i})

    threads = [threading.Thread(target=submit, args=(i,)) for i in range(20)]
    for t in threads:
        t.start()
    for t in threads:
        t.join()
    with open(settings.leaderboard_file, encoding="utf-8") as f:
        assert len(json.load(f)) == 20


def test_rejects_time_with_trailing_newline(client):
    res = client.post("/api/leaderboard", json={**RUN, "time": "4:05\n"})
    assert res.status_code == 400


def test_rejects_whitespace_only_achievement(client):
    res = client.post("/api/leaderboard", json={**RUN, "achievements": ["   "]})
    assert res.status_code == 400


def test_stores_stripped_achievements(client):
    res = client.post("/api/leaderboard", json={**RUN, "achievements": ["  First case\t"]})
    assert res.status_code == 201
    assert res.get_json()["entry"]["achievements"] == ["First case"]
    assert client.get("/api/leaderboard").get_json()["leaderboard"][0]["achievements"] == ["First case"]


@pytest.mark.parametrize(
    "contents",
    [
        "{",
        "{}",
        "[null]",
        "[{}]",
        json.dumps([{**RUN, "name": 42, "date": "2026-01-01", "achievements": []}]),
    ],
)
@pytest.mark.parametrize("method", ["GET", "POST"])
def test_corrupt_leaderboard_is_preserved(client, settings, contents, method):
    path = settings.leaderboard_file
    path.write_text(contents, encoding="utf-8")
    try:
        res = client.open("/api/leaderboard", method=method, json=RUN)
        assert res.status_code == 503
        assert res.get_json() == {"error": "The leaderboard is not available."}
    finally:
        assert path.read_text(encoding="utf-8") == contents


def test_failed_leaderboard_write_removes_temp_file(client, settings, monkeypatch):
    client.post("/api/leaderboard", json=RUN)
    path = settings.leaderboard_file
    original = path.read_bytes()

    def fail(data, stream, **kwargs):
        stream.write("[")
        raise OSError("write failed")

    monkeypatch.setattr("backend.leaderboard.json.dump", fail)
    with pytest.raises(OSError, match="write failed"):
        client.post("/api/leaderboard", json={**RUN, "score": 1500})
    assert list(path.parent.iterdir()) == [path]
    assert path.read_bytes() == original


def test_saved_leaderboard_is_readable(client, settings):
    assert client.post("/api/leaderboard", json=RUN).status_code == 201
    assert S_IMODE(settings.leaderboard_file.stat().st_mode) == 0o644


def test_rejects_oversized_submission(client):
    res = client.post("/api/leaderboard", json={**RUN, "padding": "x" * (16 * 1024)})
    assert res.status_code == 413
    assert res.get_json() == {"error": "The request is too large."}
    assert client.get("/api/leaderboard").get_json()["leaderboard"] == []
