"""
Leaderboard Service Module.

Provides logic for managing a JSON-based leaderboard, including reading,
adding, updating, and removing player entries.

Classes:
    LeaderboardEntry: TypedDict representing a single leaderboard entry.
    LeaderboardService: Service class for leaderboard operations.
"""
from typing import TypedDict
from pathlib import Path
from backend.json_storage import JSONStorage

class LeaderboardEntry(TypedDict, total=False):
    """
    Represents a single leaderboard entry.

    Attributes:
        rank (int): Player rank.
        name (str): Player name.
        score (int): Player score.
        time (str): Completion time (MM:SS).
        achievements (list[str]): List of achievements earned.
        date (str): Date of the game session (YYYY-MM-DD).
        casesSolved (int): Number of cases solved.
        difficulty (str): Difficulty level of the session.
    """
    rank: int
    name: str
    score: int
    time: str
    achievements: list[str]
    date: str
    casesSolved: int
    difficulty: str

class LeaderboardService:
    """
    Service class for managing leaderboard entries.

    Supports retrieving all entries, adding new entries, updating existing
    entries, and removing entries by index or player name.

    Attributes:
        storage (JSONStorage): JSON-based storage handler for leaderboard data.
    """

    def __init__(self, file_path: str | Path):
        """
        Initialize the service with a JSON storage file.

        Args:
            file_path (str | Path): Path to the leaderboard JSON file.

        Raises:
            IOError: If the file cannot be read or written.
        """
        self.storage = JSONStorage(file_path)

    def get_all(self) -> list[LeaderboardEntry]:
        """
        Retrieve all leaderboard entries.

        Returns:
            list[LeaderboardEntry]: List of all entries.

        Raises:
            IOError: If the storage file cannot be read.
        """
        raw_data = self.storage.load()
        return [LeaderboardEntry(**entry) for entry in raw_data]

    def add_entry(self, entry: LeaderboardEntry) -> bool:
        """
        Add a new leaderboard entry.

        Validates required fields and prevents duplicate names.

        Args:
            entry (LeaderboardEntry): Entry to add; must include at least
                'name' (non-empty string) and 'score' (non-negative int).

        Returns:
            bool: True if added successfully, False otherwise.

        Raises:
            IOError: If saving to storage fails.
        """
        name = entry.get("name")
        score = entry.get("score")

        if not isinstance(name, str) or not name.strip():
            return False
        if not isinstance(score, int) or score < 0:
            return False

        name = name.strip()
        data = self.storage.load()

        if any(e.get("name") == name for e in data):
            return False

        data.append(dict(entry))
        return self.storage.save(data)

    def update_entry(self, current_name: str, updated_fields: LeaderboardEntry) -> bool:
        """
        Update an existing leaderboard entry by player name.

        Prevents duplicate names when renaming a player.

        Args:
            current_name (str): Name of the existing entry to update.
            updated_fields (LeaderboardEntry): Fields to update.

        Returns:
            bool: True if updated successfully, False otherwise.

        Raises:
            IOError: If saving to storage fails.
        """
        if not isinstance(current_name, str) or not current_name.strip():
            return False

        current_name = current_name.strip()
        data = self.storage.load()
        new_name: str | None = updated_fields.get("name")

        if new_name:
            if not isinstance(new_name, str) or not new_name.strip():
                return False
            new_name = new_name.strip()
            if any(e.get("name") == new_name and e.get("name") != current_name for e in data):
                return False
            updated_fields["name"] = new_name

        score = updated_fields.get("score")
        if score is not None:
            if not isinstance(score, int) or score < 0:
                return False

        updated = False
        for entry in data:
            if entry.get("name") == current_name:
                entry.update(updated_fields)
                updated = True
                break

        if not updated:
            return False

        return self.storage.save(data)

    def remove_by_index(self, index: int) -> bool:
        """
        Remove a leaderboard entry by index.

        Args:
            index (int): Index of the entry to remove.

        Returns:
            bool: True if removed successfully, False otherwise.

        Raises:
            IOError: If saving to storage fails.
        """
        data = self.storage.load()
        if index < 0 or index >= len(data):
            return False

        data.pop(index)
        return self.storage.save(data)

    def remove_by_name(self, name: str) -> bool:
        """
        Remove the first leaderboard entry matching a player name.

        Args:
            name (str): Name of the player to remove.

        Returns:
            bool: True if removed successfully, False otherwise.

        Raises:
            IOError: If saving to storage fails.
        """
        if not isinstance(name, str) or not name.strip():
            return False

        name = name.strip()
        data = self.storage.load()
        filtered = [entry for entry in data if entry.get("name") != name]

        if len(filtered) == len(data):
            return False

        return self.storage.save(filtered)
