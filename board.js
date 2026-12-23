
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

        const board = document.getElementById("chessboard");
        if (!board) return;

        board.style.transform = this.flipped
            ? "rotate(180deg)"
            : "";

        board.querySelectorAll(".square").forEach(square => {
            square.style.transform = this.flipped
                ? "rotate(180deg)"
                : "";
        });

        const svg = document.getElementById("arrow-layer");
        if (svg) {
            svg.style.transform = "";
        }

        if (typeof ArrowSystem !== "undefined") {
            ArrowSystem.refresh();
        }
    },

    render() {}
};

window.Board = Board;
