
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

        board.classList.toggle("flipped", this.flipped);

        board.querySelectorAll(".square").forEach(square => {
            const index = Number(square.dataset.square);
            const row = Math.floor(index / 8);
            const col = index % 8;

            square.style.order = this.flipped
                ? (7 - row) * 8 + (7 - col)
                : index;
        });

        if (typeof ArrowSystem !== "undefined") {
            ArrowSystem.refresh();
        }
    },

    render() {
        const board = document.getElementById("chessboard");
        if (!board) return;

        board.classList.toggle("flipped", this.flipped);
    }
};

window.Board = Board;
