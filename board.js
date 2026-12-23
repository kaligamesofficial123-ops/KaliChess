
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

    render() {}
};

window.Board = Board;
