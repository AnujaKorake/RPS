# Rock–Paper–Scissors AI

A terminal game where a **decision tree** tries to predict your next move from your recent history, then plays the counter.

This is a learning demo, not a guaranteed winning AI. With only a few examples the tree can overfit, and it may do no better than chance against an unpredictable player.

## Setup

```bash
py -m pip install -r requirements.txt
```

Confirm the library installed:

```bash
py -c "import sklearn; print(sklearn.__version__)"
```

## Play in the terminal

```bash
py game.py
```

Type `rock`, `paper`, `scissors`, or `quit`. Play 15–20 rounds. Use a consistent pattern, then change it and watch how the AI responds.

## Playful 3D web UI

```bash
py -m pip install -r requirements.txt
py app.py
```

Open [http://127.0.0.1:5000](http://127.0.0.1:5000). Tap the 3D Rock / Paper / Scissors blocks. The same decision-tree AI from `game.py` powers the match.

## Deploy (Render)

The game is set up as a Python web service.

1. Push this project to a **public GitHub** repo.
2. Go to [https://dashboard.render.com](https://dashboard.render.com) and sign up (GitHub login, free Hobby plan).
3. Click **New → Blueprint** and connect the repo, **or** **New → Web Service** with:
   - **Build:** `pip install -r requirements.txt`
   - **Start:** `gunicorn app:app --bind 0.0.0.0:$PORT --workers 1 --threads 4`
   - **Plan:** Free
4. Wait for the first build. Your live URL will look like `https://rps-arena.onrender.com`.

The first visit after idle time can take about a minute (free services sleep). Scores reset when the server restarts.


## How the machine learning works

1. **Training data**  
   `history` stores your moves as numbers: rock = 0, paper = 1, scissors = 2.  
   Example: `[0, 1, 0, 1]` means Rock, Paper, Rock, Paper.

2. **Features and labels**  
   The last three moves are the features (`X`). The next move is the label (`y`) the model learns to predict.

3. **Decision Tree Classifier**  
   `DecisionTreeClassifier` is a supervised classification model. It learns relationships between previous moves and the next move.

4. **Prediction**  
   `model.predict()` estimates your next move. The `COUNTER` dictionary then selects the move that beats that prediction.

Until there are enough examples, the AI plays randomly while it collects data.

## Learning roadmap

- [x] **Stage 1 — Basic game** — rules, scores, Python functions  
- [x] **Stage 2 — ML model** — `X`, `y`, training, decision trees, `predict()`  
- [ ] **Stage 3 — Experiment** — try patterns; compare a random opponent with the AI  
- [ ] **Stage 4 — Improve it** — prediction-accuracy counter; try other models  
- [x] **Stage 5 — Add a UI** — colorful 3D arena with buttons, scores, and animations (`py app.py`)  
