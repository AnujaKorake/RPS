import random

from sklearn.tree import DecisionTreeClassifier

MOVES = ["rock", "paper", "scissors"]
COUNTER = {"rock": "paper", "paper": "scissors", "scissors": "rock"}

# Training data: each of your past moves as a number (rock=0, paper=1, scissors=2)
history = []
scores = {"user": 0, "ai": 0, "draw": 0}


def train_model():
    """Train a decision tree on sequences of 3 consecutive moves.

    Features (X): the last three moves.
    Labels (y): the move that came next.
    """
    X, y = [], []
    for i in range(len(history) - 3):
        X.append(history[i : i + 3])
        y.append(history[i + 3])

    # Need a few labeled examples before a tree is useful
    if len(X) < 3:
        return None

    model = DecisionTreeClassifier(random_state=42)
    model.fit(X, y)
    return model


def get_ai_move():
    """Predict your next move and counter it."""
    model = train_model()

    # Not enough history? Explore with random moves.
    if model is None:
        return random.choice(MOVES), None

    recent_moves = [history[-3:]]
    prediction = model.predict(recent_moves)[0]

    # Convert predicted move into its counter
    ai_move = COUNTER[MOVES[prediction]]
    return ai_move, MOVES[prediction]


def find_winner(user, ai):
    if user == ai:
        return "draw"

    winning_pairs = [
        ("rock", "scissors"),
        ("paper", "rock"),
        ("scissors", "paper"),
    ]
    if (user, ai) in winning_pairs:
        return "user"
    return "ai"


def play_round(user_move):
    """Play one round and return a snapshot for the CLI or the web UI."""
    if user_move not in MOVES:
        raise ValueError("Invalid move")

    ai_move, prediction = get_ai_move()
    result = find_winner(user_move, ai_move)
    scores[result] += 1
    history.append(MOVES.index(user_move))

    return {
        "user_move": user_move,
        "ai_move": ai_move,
        "prediction": prediction,
        "result": result,
        "scores": dict(scores),
        "rounds": len(history),
        "learning": prediction is not None,
    }


def reset_game():
    history.clear()
    scores["user"] = 0
    scores["ai"] = 0
    scores["draw"] = 0
    return {"scores": dict(scores), "rounds": 0}


def run_cli():
    print("🎮 ROCK–PAPER–SCISSORS AI")
    print("Type rock, paper, scissors, or quit.")
    print("Play consistently to give the AI patterns to learn!\n")

    while True:
        user_move = input("Your move: ").strip().lower()

        if user_move == "quit":
            break

        if user_move not in MOVES:
            print("Invalid move. Try rock, paper, or scissors.\n")
            continue

        outcome = play_round(user_move)

        if outcome["prediction"] is None:
            print("AI is still collecting examples...")
        else:
            print(f"AI predicts you will play: {outcome['prediction']}")

        print(f"AI chooses: {outcome['ai_move']}")

        if outcome["result"] == "user":
            print("You win this round!")
        elif outcome["result"] == "ai":
            print("AI wins this round!")
        else:
            print("It's a draw!")

        print(
            f"Score — You: {outcome['scores']['user']}  "
            f"AI: {outcome['scores']['ai']}  "
            f"Draws: {outcome['scores']['draw']}\n"
        )

    print("\nThanks for playing!")
    print(
        f"Final score — You: {scores['user']}  AI: {scores['ai']}  Draws: {scores['draw']}"
    )


if __name__ == "__main__":
    run_cli()
