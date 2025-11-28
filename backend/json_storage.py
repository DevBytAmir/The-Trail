"""JSON Storage Utility.

Provides a lightweight abstraction for loading, saving, appending, and removing
entries from a JSON file. All operations include safe error handling and
structured logging for better observability.
"""

import json
import os
from typing import Any, Callable
from pathlib import Path

from flask import current_app

class JSONStorage:
    """Handles reading and writing list-based JSON storage.

    The storage file contains a single JSON list of dictionaries.
    """

    def __init__(self, file_path: str | Path):
        """
        Initialize the JSON storage and ensure the directory exists.

        Args:
            file_path (str | Path): Absolute path to the JSON file.
        """
        self.file_path = file_path

        try:
            os.makedirs(os.path.dirname(file_path), exist_ok=True)
        except Exception as exc:
            current_app.logger.error(
                "Failed to create directory for %s: %s", file_path, exc
            )

    def load(self) -> list[dict[str, Any]]:
        """Load the JSON list from disk.

        Returns:
            list[dict[str, Any]]: Entries from the JSON file, or empty list.
        """
        if not os.path.exists(self.file_path):
            return []

        try:
            with open(self.file_path, "r", encoding="utf-8") as f:
                return json.load(f)

        except json.JSONDecodeError as exc:
            current_app.logger.error(
                "JSON decode error in %s: %s", self.file_path, exc
            )
            return []

        except Exception as exc:
            current_app.logger.error(
                "Error reading %s: %s", self.file_path, exc
            )
            return []

    def save(self, data: list[dict[str, Any]]) -> bool:
        """Save a list of dictionaries to the JSON file.

        Args:
            data (list[dict[str, Any]]): Data to persist.

        Returns:
            bool: True if saved successfully.
        """
        try:
            with open(self.file_path, "w", encoding="utf-8") as f:
                json.dump(data, f, indent=4, ensure_ascii=False)
            return True

        except Exception as exc:
            current_app.logger.error(
                "Error writing %s: %s", self.file_path, exc
            )
            return False

    def append(self, entry: dict[str, Any]) -> bool:
        """Append a new entry to the JSON list.

        Args:
            entry (dict[str, Any]): Entry to add.

        Returns:
            bool: True if appended successfully.
        """
        data = self.load()
        data.append(entry)
        return self.save(data)

    def remove_index(self, index: int) -> bool:
        """Remove an entry by index.

        Args:
            index (int): Zero-based index.

        Returns:
            bool: True if removed successfully.
        """
        data = self.load()

        if index < 0 or index >= len(data):
            current_app.logger.warning(
                "Index out of range (%s) for file %s (size=%d)",
                index,
                self.file_path,
                len(data),
            )
            return False

        try:
            data.pop(index)
            return self.save(data)
        except Exception as exc:
            current_app.logger.error(
                "Failed removing index %s in %s: %s", index, self.file_path, exc
            )
            return False

    def remove_by_key(self, key: str, value: Any) -> bool:
        """Remove the first entry matching a key/value pair.

        Args:
            key (str): Key to match.
            value (Any): Value to match.

        Returns:
            bool: True if an entry was found and removed.
        """
        data = self.load()
        original_len = len(data)
        removed = False

        filtered: list[dict[str, Any]] = []

        for entry in data:
            if not removed and entry.get(key) == value:
                removed = True
                continue
            filtered.append(entry)

        if not removed:
            current_app.logger.warning(
                "No entry found in %s where %s=%s",
                self.file_path,
                key,
                value,
            )
            return False

        if len(filtered) != original_len - 1:
            current_app.logger.error(
                "Entry removal length mismatch in %s (before=%d, after=%d)",
                self.file_path,
                original_len,
                len(filtered),
            )
            return False

        return self.save(filtered)

    def update_by_key(
        self,
        key: str,
        value: Any,
        updater: Callable[[dict[str, Any]], None],
    ) -> bool:
        """Update the first entry matching a key/value using a callback.

        Args:
            key (str): Key to match.
            value (Any): Value to match.
            updater (Callable[[dict[str, Any]], None]): Function to modify entry.

        Returns:
            bool: True if updated successfully.
        """
        data = self.load()
        updated = False

        for entry in data:
            if entry.get(key) == value:
                try:
                    updater(entry)
                    updated = True
                    break
                except Exception as exc:
                    current_app.logger.error(
                        "Updater function failed for entry in %s where %s=%s: %s",
                        self.file_path,
                        key,
                        value,
                        exc,
                    )
                    return False

        if not updated:
            current_app.logger.warning(
                "No entry found for update in %s where %s=%s",
                self.file_path,
                key,
                value,
            )
            return False

        return self.save(data)
