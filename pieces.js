
const Pieces = {
    symbols: {
        K: "♔",
        Q: "♕",
        R: "♖",
        B: "♗",
        N: "♘",
        P: "♙",
        k: "♚",
        q: "♛",
        r: "♜",
        b: "♝",
        n: "♞",
        p: "♟"
    },

    render(piece) {
        if (!piece || piece === ".") return "";

        const element = document.createElement("span");
        element.className =
            "chess-piece " +
            (piece === piece.toUpperCase() ? "white-piece" : "black-piece");

        element.textContent = this.symbols[piece] || "";
        element.draggable = false;

        return element;
    }
};

window.Pieces = Pieces;
