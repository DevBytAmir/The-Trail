"""
Leaderboard API Module.

Provides endpoints for interacting with the leaderboard,
including retrieving all entries, adding new entries,
updating existing entries by name, and deleting entries
by index or player name.
"""

from flask import Blueprint, jsonify, request

from backend.config import LEADERBOARD_FILE
from backend.leaderboard.service import LeaderboardService

leaderboard_service = LeaderboardService(LEADERBOARD_FILE)
leaderboard_api = Blueprint("leaderboard_api", __name__, url_prefix="/api/leaderboard")


@leaderboard_api.route("/", methods=["GET"])
def get_leaderboard():
    """
    Get all leaderboard entries.

    Returns:
        JSON response with a list of all leaderboard entries.
    """
    data = leaderboard_service.get_all()
    return jsonify({"status": "success", "leaderboard": data}), 200


@leaderboard_api.route("/", methods=["POST"])
def add_entry():
    """
    Add a new leaderboard entry.

    JSON body must include:
        name (str): Player name (non-empty).
        score (int): Player score (non-negative).

    Returns:
        JSON response indicating success (201) or error (400).
    """
    entry = request.get_json()
    if not entry or "name" not in entry or "score" not in entry:
        return jsonify({"error": "Missing 'name' or 'score'"}), 400

    name = entry.get("name")
    score = entry.get("score")

    if not isinstance(name, str) or not name.strip():
        return jsonify({"error": "'name' must be a non-empty string"}), 400
    if not isinstance(score, int) or score < 0:
        return jsonify({"error": "'score' must be a non-negative integer"}), 400

    if leaderboard_service.add_entry({"name": name.strip(), "score": score}):
        return jsonify({"status": "success", "message": "Entry added"}), 201
    return jsonify({"error": "Name already exists or save failed"}), 400


@leaderboard_api.route("/<string:name>", methods=["PUT"])
def update_entry(name: str):
    """
    Update an existing leaderboard entry by player name.

    JSON body may include fields to update, e.g., name and/or score.

    Args:
        name (str): Player name to update.

    Returns:
        JSON response indicating success (200) or error (400).
    """
    updated_fields = request.get_json()
    if not updated_fields:
        return jsonify({"error": "No fields provided for update"}), 400

    if leaderboard_service.update_entry(name, updated_fields):
        return jsonify({"status": "success", "message": "Entry updated"}), 200
    return jsonify({"error": "Name not found or duplicate name"}), 400


@leaderboard_api.route("/index/<int:index>", methods=["DELETE"])
def delete_by_index(index: int):
    """
    Delete a leaderboard entry by index.

    Args:
        index (int): Index of the entry to remove.

    Returns:
        JSON response indicating success (200) or error (404).
    """
    if leaderboard_service.remove_by_index(index):
        return jsonify({"status": "success", "message": "Entry removed"}), 200
    return jsonify({"error": "Index not found"}), 404


@leaderboard_api.route("/name/<string:name>", methods=["DELETE"])
def delete_by_name(name: str):
    """
    Delete a leaderboard entry by player name.

    Args:
        name (str): Name of the player to remove.

    Returns:
        JSON response indicating success (200) or error (404).
    """
    if leaderboard_service.remove_by_name(name):
        return jsonify({"status": "success", "message": "Entry removed"}), 200
    return jsonify({"error": "Name not found"}), 404
