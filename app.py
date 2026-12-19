"""Run the development server: `python app.py`, or `flask --app app run`."""

from backend import create_app

app = create_app()

if __name__ == "__main__":
    app.run(debug=True)
