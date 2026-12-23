const Board = {
    position: [
        "rnbqkbnr",
        "pppppppp",
        "........",
        "........",
        "........",
        "........",
        "PPPPPPPP",
        "RNBQKBNR"
    ],

    render() {
        const board = document.getElementById("chessboard");

        if (!board) return;

        board.innerHTML = "";

        this.position.forEach((row, r) => {
            [...row].forEach((piece, c) => {
                const square = document.createElement("div");

                square.className =
                    (r + c) % 2 === 0 ? "light" : "dark";

                square.textContent =
                    piece === "." ? "" : this.symbol(piece);

                board.appendChild(square);
            });
        });
    },

    symbol(piece) {
        const pieces = {
            K: "♔", Q: "♕", R: "♖",
            B: "♗", N: "♘", P: "♙",
            k: "♚", q: "♛", r: "♜",
            b: "♝", n: "♞", p: "♟"
        };

        return pieces[piece];
    }
};
