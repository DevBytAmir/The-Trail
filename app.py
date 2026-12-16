"""
Main Flask Application Entry Point.

This module initializes the Flask app, registers all blueprints, and
runs the development server.
"""

from flask import Flask

from backend.airport import airport_api
from backend.leaderboard import leaderboard_api
from backend.pages import pages
from backend.passenger import passenger_api

app = Flask(__name__)

app.register_blueprint(leaderboard_api)
app.register_blueprint(airport_api)
app.register_blueprint(passenger_api)
app.register_blueprint(pages)

if __name__ == "__main__":
    app.run(debug=True)
