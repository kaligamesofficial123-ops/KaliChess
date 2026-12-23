<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>KaliChess - Game Review</title>
    <link rel="stylesheet" href="./style.css">
</head>
<body>

<header>
    <h1>♟ KaliChess</h1>
    <p>Your personal chess analysis engine</p>
</header>

<main>
    <div class="panel">
        <h2>Game Review</h2>

        <p id="status">Loading KaliChess...</p>

        <div id="chessboard"></div>

        <button onclick="Board.render()">
            Load Chessboard
        </button>

        <button onclick="testEngine()">
            Test Engine
        </button>

        <pre id="results"></pre>
    </div>
</main>

<script src="./engine.js"></script>
<script src="./evaluator.js"></script>
<script src="./search.js"></script>
<script src="./review.js"></script>
<script src="./board.js"></script>

<script>
function testEngine() {
    const modules = {
        Engine: typeof KaliChess !== "undefined",
        Evaluator: typeof Evaluator !== "undefined",
        Search: typeof Search !== "undefined",
        Review: typeof Review !== "undefined",
        Board: typeof Board !== "undefined"
    };

    document.getElementById("results").textContent =
        Object.entries(modules)
        .map(([name, loaded]) =>
            name + ": " + (loaded ? "LOADED" : "MISSING")
        ).join("\n");

    document.getElementById("status").textContent =
        Object.values(modules).every(Boolean)
        ? "All modules loaded!"
        : "Some modules are missing.";
}

window.addEventListener("DOMContentLoaded", () => {
    if (typeof Board !== "undefined") {
        Board.render();
        document.getElementById("status").textContent =
            "KaliChess board loaded!";
    } else {
        document.getElementById("status").textContent =
            "ERROR: board.js did not load.";
    }
});
</script>

</body>
</html>
