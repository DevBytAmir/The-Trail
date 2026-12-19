"""In-memory SQLite access for the airport CSV."""

import csv
import sqlite3
from pathlib import Path
from threading import Lock

from backend.config import Settings

COLUMNS = ("name", "category", "iata_code", "latitude", "longitude", "country", "continent")


class DatabaseError(RuntimeError):
    pass


class Database:
    _lock = Lock()
    _connections: dict[Path, sqlite3.Connection] = {}

    def __init__(self, settings: Settings):
        self._path = settings.airports_file.absolute()

    def _load(self) -> sqlite3.Connection:
        connection = sqlite3.connect(":memory:", check_same_thread=False)
        try:
            connection.row_factory = sqlite3.Row
            connection.create_function("casefold", 1, str.casefold, deterministic=True)
            connection.execute(
                """
                CREATE TABLE airport (
                    name TEXT, category TEXT, iata_code TEXT, latitude REAL,
                    longitude REAL, country TEXT, continent TEXT
                )
                """
            )
            with self._path.open(encoding="utf-8", newline="") as stream:
                rows = csv.reader(stream, strict=True)
                if tuple(next(rows, ())) != COLUMNS:
                    raise csv.Error("Unexpected airport CSV header.")
                connection.executemany("INSERT INTO airport VALUES (?, ?, ?, ?, ?, ?, ?)", rows)
            connection.execute("CREATE INDEX airport_iata_code ON airport (iata_code)")
            connection.execute("CREATE INDEX airport_category ON airport (category)")
            connection.commit()
        except (OSError, UnicodeError, csv.Error, sqlite3.Error):
            connection.close()
            raise
        return connection

    def query(self, sql: str, params: tuple = ()) -> list[dict]:
        with self._lock:
            try:
                connection = self._connections.get(self._path)
                if connection is None:
                    connection = self._load()
                    self._connections[self._path] = connection
                return [dict(row) for row in connection.execute(sql, params).fetchall()]
            except (OSError, UnicodeError, csv.Error, sqlite3.Error) as err:
                raise DatabaseError("Could not load or query the airport list.") from err
