from flask import Flask, render_template

app = Flask(__name__, static_folder='static', template_folder='templates')


@app.route('/')
def index() -> str:
    """Render the main game page.

    Returns:
        str: Rendered HTML template for index page.
    """
    return render_template('index.html')

if __name__ == '__main__':
    app.run(debug=True)
