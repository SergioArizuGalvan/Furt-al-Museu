import os

from flask import Flask

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

app = Flask(__name__)
app.config["NIVELLS_DIR"] = os.path.join(BASE_DIR, "data", "levels")


if __name__ == "__main__":
    app.run(debug=True)
