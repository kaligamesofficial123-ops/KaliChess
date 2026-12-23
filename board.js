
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

        const board = document.querySelector("#board");

        if (!board) return;

        board.classList.toggle("flipped", this.flipped);

        board.querySelectorAll(".square").forEach(square => {
            square.classList.toggle("flipped", this.flipped);
        });
    },

    render() {
        const board = document.querySelector("#board");

        if (!board) return;

        board.classList.toggle("flipped", this.flipped);
    }
};

window.Board = Board;
