import os
import json
from typing import List, Dict, Any
from flask import Flask, render_template, jsonify

app = Flask(__name__, static_folder='static', template_folder='templates')

DATA_DIR: str = os.path.join(app.root_path, 'data')
LEADERBOARD_PATH: str = os.path.join(DATA_DIR, 'leaderboard.json')

def get_leaderboard_data() -> List[Dict[str, Any]]:
    """Read and return leaderboard data from JSON file.

    Returns:
        List[Dict[str, Any]]: A list of player dictionaries. Returns an empty list if
        the file does not exist or JSON decoding fails.
    """
    if not os.path.exists(LEADERBOARD_PATH):
        return []

    try:
        with open(LEADERBOARD_PATH, 'r', encoding='utf-8') as f:
            data = json.load(f)
        return data
    except json.JSONDecodeError:
        app.logger.warning("JSON Decode Error in %s. Returning empty list.", LEADERBOARD_PATH)
        return []
    except Exception as e:
        app.logger.error("Error reading leaderboard file: %s", e)
        return []

@app.route('/')
def index() -> str:
    """Render the main game page.

    Returns:
        str: Rendered HTML template for index page.
    """
    return render_template('index.html')

@app.route('/game')
def game() -> str:
    """Render the minimal game launch page for full-screen play.

    Returns:
        str: Rendered HTML template for the minimal game launch page ('game.html').
    """
    return render_template('game.html')

@app.route('/leaderboard')
def leaderboard() -> str:
    """Render the global leaderboard page.

    Returns:
        str: Rendered HTML template for leaderboard page.
    """
    return render_template('leaderboard.html')

@app.route('/about')
def about() -> str:
    """Render the about page.

    Returns:
        str: Rendered HTML template for about page.
    """
    return render_template('about.html')

@app.route('/api/leaderboard', methods=['GET'])
def api_get_leaderboard() -> Any:
    """API endpoint to serve leaderboard data as JSON.

    Fetches data from `data/leaderboard.json`, sorts by score descending,
    and returns as a JSON response.

    Returns:
        Response: Flask JSON response containing sorted leaderboard data.
    """
    data = get_leaderboard_data()
    data_sorted = sorted(data, key=lambda x: int(x.get('score', 0)), reverse=True)
    return jsonify(data_sorted)

if __name__ == '__main__':
    os.makedirs(DATA_DIR, exist_ok=True)
    app.run(debug=True)
