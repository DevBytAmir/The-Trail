"""The Trail's Flask app."""

from flask import Flask, jsonify

from backend.airports import airports_api
from backend.config import Settings
from backend.db import Database, DatabaseError
from backend.leaderboard import Leaderboard, LeaderboardUnavailable, leaderboard_api
from backend.pages import pages
from backend.passengers import PassengerList, passengers_api
from backend.weather import WeatherClient


def create_app(settings: Settings | None = None, *, db=None, weather=None) -> Flask:
    settings = settings or Settings.from_env()
    app = Flask(__name__, static_folder="../static", template_folder="../templates")
    app.config["MAX_CONTENT_LENGTH"] = 16 * 1024
    app.url_map.strict_slashes = False

    app.extensions["trail.db"] = db or Database(settings)
    app.extensions["trail.weather"] = weather or WeatherClient(
        settings.weather_url, settings.weather_timeout, settings.weather_cache_seconds
    )
    app.extensions["trail.passengers"] = PassengerList(settings.passengers_file)
    app.extensions["trail.leaderboard"] = Leaderboard(settings.leaderboard_file)

    for blueprint in (pages, airports_api, passengers_api, leaderboard_api):
        app.register_blueprint(blueprint)

    @app.errorhandler(DatabaseError)
    def database_unavailable(err: DatabaseError):
        app.logger.error("Database error: %s", err)
        return jsonify({"error": "The airport list is not available."}), 503

    @app.errorhandler(413)
    def too_large(err):
        return jsonify({"error": "The request is too large."}), 413

    @app.errorhandler(LeaderboardUnavailable)
    def leaderboard_unavailable(err: LeaderboardUnavailable):
        return jsonify({"error": "The leaderboard is not available."}), 503

    return app
