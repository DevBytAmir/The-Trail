import csv
import sqlite3
from concurrent.futures import ThreadPoolExecutor
from threading import Barrier
from unittest.mock import patch

import pytest

from backend.db import Database, DatabaseError


def test_query_errors_become_database_errors(db):
    with pytest.raises(DatabaseError) as raised:
        db.query("SELECT * FROM missing_table")
    assert isinstance(raised.value.__cause__, sqlite3.Error)
    assert db.query("SELECT 1 AS value") == [{"value": 1}]


def test_concurrent_queries_load_csv_once_across_database_instances(settings):
    databases = [Database(settings) for _ in range(2)]
    barrier = Barrier(12)

    def query(index):
        barrier.wait(timeout=5)
        return databases[index % 2].query("SELECT COUNT(*) AS total FROM airport")

    with patch("backend.db.csv.reader", wraps=csv.reader) as reader, ThreadPoolExecutor(12) as executor:
        assert list(executor.map(query, range(48))) == [[{"total": 12}]] * 48
    reader.assert_called_once()
