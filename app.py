import os

from flask import Flask, jsonify, render_template, request

from game import MOVES, history, play_round, reset_game, scores

app = Flask(__name__)


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/play", methods=["POST"])
def play():
    data = request.get_json(silent=True) or {}
    move = str(data.get("move", "")).strip().lower()
    if move not in MOVES:
        return jsonify({"error": "Invalid move. Try rock, paper, or scissors."}), 400
    return jsonify(play_round(move))


@app.route("/api/reset", methods=["POST"])
def reset():
    return jsonify(reset_game())


@app.route("/api/state")
def state():
    return jsonify({"scores": dict(scores), "rounds": len(history)})


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    debug = os.environ.get("FLASK_DEBUG", "0") == "1"
    app.run(host="0.0.0.0", port=port, debug=debug)
