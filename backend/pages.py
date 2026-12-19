"""The site's HTML pages."""

from flask import Blueprint, redirect, render_template

pages = Blueprint("pages", __name__)


@pages.get("/")
def index():
    return render_template("index.html")


@pages.get("/game")
def game():
    return render_template("game.html")


@pages.get("/leaderboard")
def leaderboard():
    return render_template("leaderboard.html")


@pages.get("/about")
def about():
    return render_template("about.html")


@pages.get("/api")
def api_root():
    return redirect("/api/docs")


@pages.get("/api/docs")
def api_docs():
    return render_template("docs.html")
