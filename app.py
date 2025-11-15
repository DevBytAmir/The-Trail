from flask import Flask, render_template

app = Flask(__name__, static_folder='static', template_folder='templates')


@app.route('/')
def index() -> str:
    """Render the main game page.

    Returns:
        str: Rendered HTML template for index page.
    """
    return render_template('index.html')

@app.route('/about')
def about() -> str:
    """Render the about page.

    Returns:
        str: Rendered HTML template for about page.
    """
    return render_template('about.html')

if __name__ == '__main__':
    app.run(debug=True)
