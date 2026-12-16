"""
Passenger API Module.

Provides endpoints for read-only access to passenger data,
including retrieving all passengers, searching by name,
fetching a passenger by fingerprint, and getting random passengers.
"""

from flask import Blueprint, jsonify, request

from backend.airport.service import AirportService

airport_service = AirportService()
airport_api = Blueprint("airport_api", __name__, url_prefix="/api/airport")


@airport_api.route("/", methods=["GET"])
def get_all_airports():
    """
    Get all airports, optionally limited.

    Args:
        limit (int, optional): Maximum number of airports to return.

    Returns:
        JSON response with a list of airports.
    """
    limit = request.args.get("limit", type=int)
    airports = airport_service.get_all_limited(limit=limit) if limit else airport_service.get_all()
    return jsonify(airports), 200


@airport_api.route("/iata/<string:iata_code>", methods=["GET"])
def get_airport_by_iata(iata_code: str):
    """
    Get a single airport by IATA code.

    Args:
        iata_code (str): The IATA code of the airport.

    Returns:
        JSON response with the airport record if found, or 404 if not found.
    """
    airport = airport_service.get_by_iata(iata_code)
    if not airport:
        return jsonify({"error": f"Airport with IATA code '{iata_code}' not found"}), 404
    return jsonify(airport), 200


@airport_api.route("/name/<string:name>", methods=["GET"])
def get_airport_by_name(name: str):
    """
    Get a single airport by name.

    Args:
        name (str): The full name of the airport.

    Returns:
        JSON response with the airport record if found, or 404 if not found.
    """
    airport = airport_service.get_by_name(name)
    if not airport:
        return jsonify({"error": f"Airport with name '{name}' not found"}), 404
    return jsonify(airport), 200


@airport_api.route("/random", methods=["GET"])
def get_random_airports():
    """
    Get a random set of airports, optionally distributed by continent.

    Args:
        total (int, optional): Total number of random airports to return.
        per_continent (int | str, optional):
            - If int: Number of airports to select per continent.
            - If str: Comma-separated list of continent=count, e.g., "NA=5,EU=3".

    Returns:
        JSON response with the selected random airports.
    """
    total = request.args.get("total", type=int)
    per_continent_arg = request.args.get("per_continent")

    per_continent_value: int | dict[str, int] | None = None

    if per_continent_arg:
        try:
            per_continent_value = int(per_continent_arg)
        except ValueError:
            per_continent_dict = {}
            try:
                for item in per_continent_arg.split(","):
                    if "=" in item:
                        continent, count = item.split("=")
                        per_continent_dict[continent.strip()] = int(count)

                if per_continent_dict:
                    per_continent_value = per_continent_dict
                else:
                    return jsonify(
                        {"error": "Invalid per_continent format. Must be an integer or 'NA=5,EU=3'"}
                    ), 400
            except Exception:
                return jsonify(
                    {"error": "Invalid per_continent format. Check continent codes and integer counts."}
                ), 400

    try:
        airports = airport_service.get_random_airports(total=total, per_continent=per_continent_value)
        return jsonify(airports), 200

    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    except Exception:
        return jsonify({"error": "Internal server error during airport selection."}), 500
