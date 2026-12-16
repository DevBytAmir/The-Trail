"""
Passenger API Module.

Provides endpoints for read-only access to passenger data,
including retrieving all passengers, searching by name,
fetching a passenger by fingerprint, and getting random passengers.
"""

from flask import Blueprint, jsonify, request

from backend.config import PASSENGERS_FILE
from backend.passenger.service import PassengerService

passenger_service = PassengerService(PASSENGERS_FILE)
passenger_api = Blueprint("passenger_api", __name__, url_prefix="/api/passenger")


@passenger_api.route("/", methods=["GET"])
def get_all_passengers():
    """
    Get all passengers, optionally limited.

    Args:
        limit (int, optional): Maximum number of passengers to return.

    Returns:
        JSON response with a list of passengers.
    """
    limit = request.args.get("limit", type=int)
    try:
        passengers = passenger_service.get_all()
        if limit:
            passengers = passengers[:limit]
        return jsonify(passengers), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@passenger_api.route("/search", methods=["GET"])
def search_passengers():
    """
    Search passengers by first or last name.

    Args:
        query (str): Search keyword (required).

    Returns:
        JSON response with matching passengers, or 400 if query is missing.
    """
    query = request.args.get("query", type=str)
    if not query:
        return jsonify({"error": "Query parameter is required"}), 400

    try:
        results = passenger_service.search(query)
        return jsonify(results), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@passenger_api.route("/fingerprint/<string:fingerprint>", methods=["GET"])
def get_passenger_by_fingerprint(fingerprint: str):
    """
    Get a single passenger by fingerprint.

    Args:
        fingerprint (str): Fingerprint ID.

    Returns:
        JSON response with passenger record if found, or 404 if not found.
    """
    try:
        passenger = passenger_service.get_by_fingerprint(fingerprint)
        if not passenger:
            return jsonify({"error": f"Passenger with fingerprint '{fingerprint}' not found"}), 404
        return jsonify(passenger), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@passenger_api.route("/random", methods=["GET"])
def get_random_passengers():
    """
    Get a random set of passengers.

    Args:
        total (int, optional): Number of passengers to return. Defaults to 5.

    Returns:
        JSON response with the selected random passengers.
    """
    total = request.args.get("total", default=5, type=int)
    try:
        passengers = passenger_service.get_random_passengers(total=total)
        return jsonify(passengers), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500
