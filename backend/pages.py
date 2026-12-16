"""
Frontend Pages Blueprint.

Defines the blueprint responsible for rendering all user-facing HTML templates.
"""

from flask import Blueprint, redirect, render_template

pages = Blueprint("pages", __name__)


@pages.route("/")
def index() -> str:
    """
    Render the main landing page.

    Returns:
        str: Rendered 'index.html' template.
    """
    return render_template("index.html")


@pages.route("/game")
def game() -> str:
    """
    Render the 'game' page.

    Returns:
        str: Rendered 'game.html' template.
    """
    return render_template("game.html")


@pages.route("/leaderboard")
def leaderboard() -> str:
    """
    Render the 'leaderboard' page.

    Returns:
        str: Rendered 'leaderboard.html' template.
    """
    return render_template("leaderboard.html")


@pages.route("/about")
def about() -> str:
    """
    Render the 'About' page.

    Returns:
        str: Rendered 'about.html' template.
    """
    return render_template("about.html")


@pages.route("/api")
def api_redirect():
    """
    Redirect /api to /api/docs.

    Returns:
        Response: HTTP redirect to the API documentation.
    """
    return redirect("/api/docs")


@pages.route("/api/docs")
def api_docs() -> str:
    """
    Render the API documentation page.

    Returns:
        str: Rendered 'docs.html' template.
    """
    return render_template("docs.html")
