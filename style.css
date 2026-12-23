
const Board = {
    pieces: {
        K: "♔", Q: "♕", R: "♖",
        B: "♗", N: "♘", P: "♙",
        k: "♚", q: "♛", r: "♜",
        b: "♝", n: "♞", p: "♟"
    },

    render() {
        // Game.js handles the interactive chessboard.
        // This file provides consistent piece artwork.
    },

    pieceHTML(piece) {
        if (!piece || piece === ".") return "";

        const color = piece === piece.toUpperCase()
            ? "white"
            : "black";

        return `
            <span class="chess-piece ${color} piece-${piece.toLowerCase()}">
                ${this.pieces[piece]}
            </span>
        `;
    }
};

window.Board = Board;
