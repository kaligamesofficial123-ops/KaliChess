const Game = {
    selected: null,
    turn: "white",
    history: [],

    board: [
        "rnbqkbnr",
        "pppppppp",
        "........",
        "........",
        "........",
        "........",
        "PPPPPPPP",
        "RNBQKBNR"
    ],

    initialBoard: [
        "rnbqkbnr",
        "pppppppp",
        "........",
        "........",
        "........",
        "........",
        "PPPPPPPP",
        "RNBQKBNR"
    ],

    init() {
        this.board = this.initialBoard.slice();
        this.turn = "white";
        this.selected = null;
        this.history = [];
        this.draw();
    },

    draw() {
        const element = document.getElementById("chessboard");
        if (!element) return;

        element.innerHTML = "";

        this.board.forEach((row, r) => {
            [...row].forEach((piece, c) => {
                const square = document.createElement("button");
                square.type = "button";
                square.className =
                    "square " + ((r + c) % 2 ? "dark" : "light");

                square.textContent = Board.symbols[piece] || "";

                if (this.selected?.r === r && this.selected?.c === c) {
                    square.classList.add("selected");
                }

                square.addEventListener("click", () => this.click(r, c));
                element.appendChild(square);
            });
        });

        const status = document.getElementById("status");
        if (status) status.textContent =
            this.turn.toUpperCase() + " TO MOVE";
    },

    click(r, c) {
        const piece = this.board[r][c];

        if (this.selected) {
            const from = this.selected;

            if (this.isLegal(from.r, from.c, r, c)) {
                this.history.push({
                    board: this.board.slice(),
                    turn: this.turn
                });

                this.move(from.r, from.c, r, c);
                this.selected = null;
                this.turn = this.turn === "white" ? "black" : "white";
            } else if (piece !== "." && this.isMine(piece)) {
                this.selected = {r, c};
            } else {
                this.selected = null;
            }
        } else if (piece !== "." && this.isMine(piece)) {
            this.selected = {r, c};
        }

        this.draw();
    },

    undo() {
        if (!this.history.length) return;

        const previous = this.history.pop();
        this.board = previous.board;
        this.turn = previous.turn;
        this.selected = null;
        this.draw();
    },

    isMine(piece) {
        return this.turn === "white"
            ? piece === piece.toUpperCase()
            : piece === piece.toLowerCase();
    },

    isLegal(fr, fc, tr, tc) {
        const piece = this.board[fr][fc];
        const target = this.board[tr][tc];

        if (fr === tr && fc === tc) return false;
        if (target !== "." && this.isMine(target)) return false;

        const dr = tr - fr;
        const dc = tc - fc;
        const p = piece.toLowerCase();

        if (p === "p") {
            const direction = piece === "P" ? -1 : 1;
            const start = piece === "P" ? 6 : 1;

            if (dc === 0 && target === ".") {
                if (dr === direction) return true;
                if (fr === start && dr === direction * 2 &&
                    this.board[fr + direction][fc] === ".") return true;
            }

            return Math.abs(dc) === 1 &&
                dr === direction && target !== ".";
        }

        if (p === "n") {
            return Math.abs(dr) === 2 && Math.abs(dc) === 1 ||
                   Math.abs(dr) === 1 && Math.abs(dc) === 2;
        }

        if (p === "k") {
            return Math.max(Math.abs(dr), Math.abs(dc)) === 1;
        }

        const straight = dr === 0 || dc === 0;
        const diagonal = Math.abs(dr) === Math.abs(dc);

        if (p === "r" && !straight) return false;
        if (p === "b" && !diagonal) return false;
        if (p === "q" && !straight && !diagonal) return false;

        const steps = Math.max(Math.abs(dr), Math.abs(dc));
        const sr = Math.sign(dr);
        const sc = Math.sign(dc);

        for (let i = 1; i < steps; i++) {
            if (this.board[fr + sr * i][fc + sc * i] !== ".") {
                return false;
            }
        }

        return true;
    },

    move(fr, fc, tr, tc) {
        const rows = this.board.map(row => row.split(""));
        rows[tr][tc] = rows[fr][fc];
        rows[fr][fc] = ".";

        if (rows[tr][tc] === "P" && tr === 0) rows[tr][tc] = "Q";
        if (rows[tr][tc] === "p" && tr === 7) rows[tr][tc] = "q";

        this.board = rows.map(row => row.join(""));
    }
};

window.addEventListener("DOMContentLoaded", () => Game.init());
