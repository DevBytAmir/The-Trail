"""
Passenger Service Module.

Provides read-only operations for managing a JSON-based passenger list,
including retrieving all passengers, searching by name, fingerprint lookup,
and random selection.

Classes:
    PassengerEntry: TypedDict representing a single passenger record.
    PassengerService: Service class for passenger operations.
"""

from pathlib import Path
from random import sample
from typing import TypedDict

from backend.json_storage import JSONStorage


class PassengerEntry(TypedDict, total=False):
    """
    Represents a single passenger record.

    Attributes:
        first_name (str): Passenger's first name.
        last_name (str): Passenger's last name.
        age (int): Passenger's age.
        gender (str): Passenger gender.
        fingerprint (str): Unique fingerprint identifier.
    """

    first_name: str
    last_name: str
    age: int
    gender: str
    fingerprint: str


class PassengerService:
    """
    Service class for read-only operations on the passenger JSON list.

    Supports fetching all passengers, retrieving by fingerprint, searching
    by name, and getting random passengers.

    Attributes:
        storage (JSONStorage): JSON-based storage handler for passenger data.
    """

    def __init__(self, file_path: str | Path):
        """
        Initialize the service with a JSON storage file.

        Args:
            file_path (str | Path): Absolute path to the passengers JSON file.
        """
        self.storage = JSONStorage(file_path)

    def get_all(self) -> list[PassengerEntry]:
        """
        Retrieve all passengers.

        Returns:
            list[PassengerEntry]: A list of all passenger records.
        """
        data = self.storage.load()
        return [PassengerEntry(**entry) for entry in data]

    def get_by_fingerprint(self, fingerprint: str) -> PassengerEntry | None:
        """
        Retrieve a single passenger by fingerprint.

        Args:
            fingerprint (str): Fingerprint ID to search for.

        Returns:
            PassengerEntry | None: Matching passenger or None if not found.
        """
        if not isinstance(fingerprint, str) or not fingerprint.strip():
            return None

        fingerprint = fingerprint.strip().lower()
        for entry in self.storage.load():
            if entry.get("fingerprint", "").lower() == fingerprint:
                return PassengerEntry(**entry)
        return None

    def search(self, query: str) -> list[PassengerEntry]:
        """
        Search passengers by partial match on first or last name.

        Args:
            query (str): Search keyword.

        Returns:
            list[PassengerEntry]: Matching passengers.
        """
        if not isinstance(query, str) or not query.strip():
            return []

        query = query.strip().lower()
        results: list[PassengerEntry] = []

        for entry in self.storage.load():
            first = entry.get("first_name", "").lower()
            last = entry.get("last_name", "").lower()
            full = f"{first} {last}"
            if query in first or query in last or query in full:
                results.append(PassengerEntry(**entry))

        return results

    def get_random_passengers(self, total: int = 5) -> list[PassengerEntry]:
        """
        Retrieve a random selection of passengers.

        Args:
            total (int): Number of passengers to return. Defaults to 5.

        Returns:
            list[PassengerEntry]: Randomly selected passengers.
        """
        all_passengers = self.get_all()
        return sample(all_passengers, min(total, len(all_passengers)))
