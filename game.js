
const Game = {
    board: [],
    turn: "white",
    selected: null,
    history: [],
    castling: { K: true, Q: true, k: true, q: true },
    enPassant: null,

    init() {
        this.board = [
            ..."rnbqkbnr",
            ..."pppppppp",
            ..."........",
            ..."........",
            ..."........",
            ..."........",
            ..."PPPPPPPP",
            ..."RNBQKBNR"
        ];

        this.turn = "white";
        this.selected = null;
        this.history = [];
        this.castling = { K: true, Q: true, k: true, q: true };
        this.enPassant = null;
        this.draw();
    },

    color(piece) {
        if (piece === ".") return null;
        return piece === piece.toUpperCase() ? "white" : "black";
    },

    inside(r, c) {
        return r >= 0 && r < 8 && c >= 0 && c < 8;
    },

    index(r, c) {
        return r * 8 + c;
    },

    isAttacked(r, c, byColor) {
        const enemy = byColor === "white" ? "P" : "p";
        const pawnDirection = byColor === "white" ? 1 : -1;

        for (const dc of [-1, 1]) {
            const rr = r + pawnDirection;
            const cc = c + dc;
            if (this.inside(rr, cc) &&
                this.board[this.index(rr, cc)] === enemy) return true;
        }

        const knight = byColor === "white" ? "N" : "n";
        const knightMoves = [
            [-2,-1],[-2,1],[-1,-2],[-1,2],
            [1,-2],[1,2],[2,-1],[2,1]
        ];

        for (const [dr, dc] of knightMoves) {
            const rr = r + dr, cc = c + dc;
            if (this.inside(rr, cc) &&
                this.board[this.index(rr, cc)] === knight) return true;
        }

        const king = byColor === "white" ? "K" : "k";

        for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
                if (!dr && !dc) continue;
                const rr = r + dr, cc = c + dc;
                if (this.inside(rr, cc) &&
                    this.board[this.index(rr, cc)] === king) return true;
            }
        }

        const directions = [
            [-1,0],[1,0],[0,-1],[0,1],
            [-1,-1],[-1,1],[1,-1],[1,1]
        ];

        for (let d = 0; d < directions.length; d++) {
            const [dr, dc] = directions[d];
            let rr = r + dr, cc = c + dc;

            while (this.inside(rr, cc)) {
                const piece = this.board[this.index(rr, cc)];

                if (piece !== ".") {
                    if (this.color(piece) === byColor) {
                        const p = piece.toLowerCase();

                        if (
                            p === "q" ||
                            (d < 4 && p === "r") ||
                            (d >= 4 && p === "b")
                        ) return true;
                    }
                    break;
                }

                rr += dr;
                cc += dc;
            }
        }

        return false;
    },

    inCheck(color = this.turn) {
        const king = color === "white" ? "K" : "k";
        const square = this.board.indexOf(king);

        if (square < 0) return true;

        const r = Math.floor(square / 8);
        const c = square % 8;
        const enemy = color === "white" ? "black" : "white";

        return this.isAttacked(r, c, enemy);
    },

    pseudoMoves(from) {
        const piece = this.board[from];
        const color = this.color(piece);
        if (!piece || piece === ".") return [];

        const r = Math.floor(from / 8);
        const c = from % 8;
        const p = piece.toLowerCase();
        const moves = [];

        const add = (rr, cc, extra = {}) => {
            if (!this.inside(rr, cc)) return;

            const to = this.index(rr, cc);
            const target = this.board[to];

            if (this.color(target) === color) return;

            moves.push({ from, to, ...extra });
        };

        if (p === "p") {
            const dir = color === "white" ? -1 : 1;
            const start = color === "white" ? 6 : 1;
            const next = r + dir;

            if (this.inside(next, c) &&
                this.board[this.index(next, c)] === ".") {
                add(next, c);

                const twice = r + dir * 2;
                if (r === start &&
                    this.board[this.index(twice, c)] === ".") {
                    add(twice, c);
                }
            }

            for (const dc of [-1, 1]) {
                const rr = r + dir, cc = c + dc;
                if (!this.inside(rr, cc)) continue;

                const to = this.index(rr, cc);

                if (this.color(this.board[to]) ===
                    (color === "white" ? "black" : "white")) {
                    add(rr, cc);
                } else if (to === this.enPassant) {
                    moves.push({ from, to, enPassant: true });
                }
            }
        }

        if (p === "n") {
            for (const [dr, dc] of [
                [-2,-1],[-2,1],[-1,-2],[-1,2],
                [1,-2],[1,2],[2,-1],[2,1]
            ]) add(r + dr, c + dc);
        }

        if (p === "k") {
            for (let dr = -1; dr <= 1; dr++) {
                for (let dc = -1; dc <= 1; dc++) {
                    if (dr || dc) add(r + dr, c + dc);
                }
            }

            const enemy = color === "white" ? "black" : "white";
            const home = color === "white" ? 60 : 4;
            const kingSide = color === "white" ? "K" : "k";
            const queenSide = color === "white" ? "Q" : "q";

            if (from === home && !this.inCheck(color)) {
                if (
                    this.castling[kingSide] &&
                    this.board[home + 1] === "." &&
                    this.board[home + 2] === "." &&
                    this.board[home + 3] ===
                        (color === "white" ? "R" : "r") &&
                    !this.isAttacked(r, c + 1, enemy) &&
                    !this.isAttacked(r, c + 2, enemy)
                ) {
                    moves.push({ from, to: home + 2, castle: "king" });
                }

                if (
                    this.castling[queenSide] &&
                    this.board[home - 1] === "." &&
                    this.board[home - 2] === "." &&
                    this.board[home - 3] === "." &&
                    this.board[home - 4] ===
                        (color === "white" ? "R" : "r") &&
                    !this.isAttacked(r, c - 1, enemy) &&
                    !this.isAttacked(r, c - 2, enemy)
                ) {
                    moves.push({ from, to: home - 2, castle: "queen" });
                }
            }
        }

        if (["b", "r", "q"].includes(p)) {
            const directions = [
                [-1,0],[1,0],[0,-1],[0,1],
                [-1,-1],[-1,1],[1,-1],[1,1]
            ];

            for (let d = 0; d < directions.length; d++) {
                if (p === "b" && d < 4) continue;
                if (p === "r" && d >= 4) continue;

                const [dr, dc] = directions[d];
                let rr = r + dr, cc = c + dc;

                while (this.inside(rr, cc)) {
                    const to = this.index(rr, cc);
                    if (this.color(this.board[to]) === color) break;

                    add(rr, cc);
                    if (this.board[to] !== ".") break;

                    rr += dr;
                    cc += dc;
                }
            }
        }

        return moves;
    },

    makeTemporary(move) {
        const saved = {
            board: this.board.slice(),
            castling: { ...this.castling },
            enPassant: this.enPassant
        };

        this.applyMove(move);
        return saved;
    },

    restore(saved) {
        this.board = saved.board;
        this.castling = saved.castling;
        this.enPassant = saved.enPassant;
    },

    applyMove(move) {
        const { from, to } = move;
        const piece = this.board[from];
        const captured = this.board[to];

        this.board[to] = piece;
        this.board[from] = ".";

        if (move.enPassant) {
            this.board[to + (piece === "P" ? 8 : -8)] = ".";
        }

        if (move.castle) {
            const rookFrom = move.castle === "king" ? from + 3 : from - 4;
            const rookTo = move.castle === "king" ? from + 1 : from - 1;
            this.board[rookTo] = this.board[rookFrom];
            this.board[rookFrom] = ".";
        }

        if (piece === "K") {
            this.castling.K = false;
            this.castling.Q = false;
        }
        if (piece === "k") {
            this.castling.k = false;
            this.castling.q = false;
        }

        const rights = { 0: "q", 7: "k", 56: "Q", 63: "K" };

        if (piece.toLowerCase() === "r" && rights[from]) {
            this.castling[rights[from]] = false;
        }
        if (captured.toLowerCase() === "r" && rights[to]) {
            this.castling[rights[to]] = false;
        }

        this.enPassant = null;

        if (piece.toLowerCase() === "p" &&
            Math.abs(to - from) === 16) {
            this.enPassant = (to + from) / 2;
        }

        if (piece === "P" && Math.floor(to / 8) === 0) {
            this.board[to] = "Q";
        }
        if (piece === "p" && Math.floor(to / 8) === 7) {
            this.board[to] = "q";
        }
    },

    legalMoves(from) {
        const color = this.color(this.board[from]);
        if (!color) return [];

        return this.pseudoMoves(from).filter(move => {
            const saved = this.makeTemporary(move);
            const illegal = this.inCheck(color);
            this.restore(saved);
            return !illegal;
        });
    },

    allLegalMoves(color = this.turn) {
        const result = [];

        this.board.forEach((piece, i) => {
            if (this.color(piece) === color) {
                result.push(...this.legalMoves(i));
            }
        });

        return result;
    },

    click(square) {
        const piece = this.board[square];

        if (this.selected !== null) {
            const moves = this.legalMoves(this.selected);
            const move = moves.find(m => m.to === square);

            if (move) {
                this.history.push({
                    board: this.board.slice(),
                    turn: this.turn,
                    castling: { ...this.castling },
                    enPassant: this.enPassant
                });

                this.applyMove(move);
                this.turn = this.turn === "white" ? "black" : "white";
                this.selected = null;
                this.draw();
                return;
            }
        }

        if (this.color(piece) === this.turn) {
            this.selected = square;
        } else {
            this.selected = null;
        }

        this.draw();
    },

    undo() {
        const previous = this.history.pop();
        if (!previous) return;

        this.board = previous.board;
        this.turn = previous.turn;
        this.castling = previous.castling;
        this.enPassant = previous.enPassant;
        this.selected = null;
        this.draw();
    },

    draw() {
        const element = document.getElementById("chessboard");
        if (!element) return;

        element.innerHTML = "";

        const destinations = this.selected === null
            ? []
            : this.legalMoves(this.selected).map(m => m.to);

        this.board.forEach((piece, i) => {
            const square = document.createElement("button");
            square.type = "button";

            const r = Math.floor(i / 8);
            const c = i % 8;

            square.className =
                "square " + ((r + c) % 2 ? "dark" : "light");

            if (this.selected === i) square.classList.add("selected");
            if (destinations.includes(i)) square.classList.add("legal");

            square.textContent = Board.symbols[piece] || "";
            square.addEventListener("click", () => this.click(i));

            element.appendChild(square);
        });

        const moves = this.allLegalMoves();
        const check = this.inCheck(this.turn);
        const status = document.getElementById("status");

        if (status) {
            if (moves.length === 0) {
                status.textContent = check
                    ? "CHECKMATE — " +
                      (this.turn === "white" ? "BLACK" : "WHITE") +
                      " WINS!"
                    : "DRAW — STALEMATE";
            } else {
                status.textContent =
                    this.turn.toUpperCase() + " TO MOVE" +
                    (check ? " — CHECK!" : "");
            }
        }
    }
};

window.addEventListener("DOMContentLoaded", () => Game.init());
