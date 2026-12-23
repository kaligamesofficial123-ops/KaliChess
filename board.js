
const Board = {
    symbols: {
        K: "♔", Q: "♕", R: "♖",
        B: "♗", N: "♘", P: "♙",
        k: "♚", q: "♛", r: "♜",
        b: "♝", n: "♞", p: "♟"
    },

    pieces: {
        K: "♔", Q: "♕", R: "♖",
        B: "♗", N: "♘", P: "♙",
        k: "♚", q: "♛", r: "♜",
        b: "♝", n: "♞", p: "♟"
    },

    flipped: false,

    flip() {
        this.flipped = !this.flipped;
        Game.draw();
    },

    render() {
        const board = document.getElementById("chessboard");
        if (!board) return;

        const squares = [...board.querySelectorAll(".square")];

        squares.forEach(square => {
            const index = Number(square.dataset.square);
            const row = Math.floor(index / 8);
            const col = index % 8;

            square.style.order = this.flipped
                ? (7 - row) * 8 + (7 - col)
                : index;

            square.style.transform = this.flipped
                ? "rotate(180deg)"
                : "";
        });
    }
};

window.Board = Board;
