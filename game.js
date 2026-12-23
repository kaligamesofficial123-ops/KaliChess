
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
        if (!piece || piece === ".") return null;
        return piece === piece.toUpperCase() ? "white" : "black";
    },

    inside(r, c) {
        return r >= 0 && r < 8 && c >= 0 && c < 8;
    },

    index(r, c) {
        return r * 8 + c;
    },

    isAttacked(r, c, byColor) {
        const pawn = byColor === "white" ? "P" : "p";
        const direction = byColor === "white" ? 1 : -1;

        for (const dc of [-1, 1]) {
            const rr = r + direction;
            const cc = c + dc;

            if (this.inside(rr, cc) &&
                this.board[this.index(rr, cc)] === pawn) {
                return true;
            }
        }

        const knight = byColor === "white" ? "N" : "n";

        for (const [dr, dc] of [
            [-2,-1],[-2,1],[-1,-2],[-1,2],
            [1,-2],[1,2],[2,-1],[2,1]
        ]) {
            const rr = r + dr;
            const cc = c + dc;

            if (this.inside(rr, cc) &&
                this.board[this.index(rr, cc)] === knight) {
                return true;
            }
        }

        const king = byColor === "white" ? "K" : "k";

        for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
                if (!dr && !dc) continue;

                const rr = r + dr;
                const cc = c + dc;

                if (this.inside(rr, cc) &&
                    this.board[this.index(rr, cc)] === king) {
                    return true;
                }
            }
        }

        const directions = [
            [-1,0],[1,0],[0,-1],[0,1],
            [-1,-1],[-1,1],[1,-1],[1,1]
        ];

        for (let d = 0; d < directions.length; d++) {
            const [dr, dc] = directions[d];
            let rr = r + dr;
            let cc = c + dc;

            while (this.inside(rr, cc)) {
                const piece = this.board[this.index(rr, cc)];

                if (piece !== ".") {
                    if (this.color(piece) === byColor) {
                        const type = piece.toLowerCase();

                        if (
                            type === "q" ||
                            (d < 4 && type === "r") ||
                            (d >= 4 && type === "b")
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

        if (square === -1) return true;

        return this.isAttacked(
            Math.floor(square / 8),
            square % 8,
            color === "white" ? "black" : "white"
        );
    },

    pseudoMoves(from) {
        const piece = this.board[from];
        const color = this.color(piece);

        if (!color) return [];

        const type = piece.toLowerCase();
        const r = Math.floor(from / 8);
        const c = from % 8;
        const moves = [];

        const add = (rr, cc, extra = {}) => {
            if (!this.inside(rr, cc)) return;

            const to = this.index(rr, cc);
            const target = this.board[to];

            if (this.color(target) === color) return;
            if (target.toLowerCase() === "k") return;

            moves.push({ from, to, ...extra });
        };

        if (type === "p") {
            const dir = color === "white" ? -1 : 1;
            const start = color === "white" ? 6 : 1;
            const next = r + dir;

            if (this.inside(next, c) &&
                this.board[this.index(next, c)] === ".") {
                add(next, c);

                const two = r + 2 * dir;

                if (r === start &&
                    this.board[this.index(two, c)] === ".") {
                    add(two, c);
                }
            }

            for (const dc of [-1, 1]) {
                const rr = r + dir;
                const cc = c + dc;

                if (!this.inside(rr, cc)) continue;

                const to = this.index(rr, cc);

                if (this.color(this.board[to]) &&
                    this.color(this.board[to]) !== color) {
                    add(rr, cc);
                }

                if (to === this.enPassant &&
                    this.board[to] === ".") {
                    add(rr, cc, { enPassant: true });
                }
            }
        }

        if (type === "n") {
            for (const [dr, dc] of [
                [-2,-1],[-2,1],[-1,-2],[-1,2],
                [1,-2],[1,2],[2,-1],[2,1]
            ]) {
                add(r + dr, c + dc);
            }
        }

        if (type === "k") {
            for (let dr = -1; dr <= 1; dr++) {
                for (let dc = -1; dc <= 1; dc++) {
                    if (dr || dc) add(r + dr, c + dc);
                }
            }

            const row = color === "white" ? 7 : 0;
            const enemy = color === "white" ? "black" : "white";
            const rights = color === "white" ? ["K", "Q"] : ["k", "q"];

            if (r === row && c === 4 && !this.inCheck(color)) {
                if (
                    this.castling[rights[0]] &&
                    this.board[this.index(row, 5)] === "." &&
                    this.board[this.index(row, 6)] === "." &&
                    this.board[this.index(row, 7)] ===
                        (color === "white" ? "R" : "r") &&
                    !this.isAttacked(row, 5, enemy) &&
                    !this.isAttacked(row, 6, enemy)
                ) {
                    add(row, 6, { castle: "king" });
                }

                if (
                    this.castling[rights[1]] &&
                    this.board[this.index(row, 3)] === "." &&
                    this.board[this.index(row, 2)] === "." &&
                    this.board[this.index(row, 1)] === "." &&
                    this.board[this.index(row, 0)] ===
                        (color === "white" ? "R" : "r") &&
                    !this.isAttacked(row, 3, enemy) &&
                    !this.isAttacked(row, 2, enemy)
                ) {
                    add(row, 2, { castle: "queen" });
                }
            }
        }

        if (["b", "r", "q"].includes(type)) {
            const dirs = [];

            if (type !== "b") {
                dirs.push([-1,0],[1,0],[0,-1],[0,1]);
            }

            if (type !== "r") {
                dirs.push([-1,-1],[-1,1],[1,-1],[1,1]);
            }

            for (const [dr, dc] of dirs) {
                let rr = r + dr;
                let cc = c + dc;

                while (this.inside(rr, cc)) {
                    const target = this.board[this.index(rr, cc)];

                    if (this.color(target) === color) break;

                    add(rr, cc);

                    if (target !== ".") break;

                    rr += dr;
                    cc += dc;
                }
            }
        }

        return moves;
    },

    snapshot() {
        return {
            board: [...this.board],
            turn: this.turn,
            castling: { ...this.castling },
            enPassant: this.enPassant
        };
    },

    restore(saved) {
        this.board = [...saved.board];
        this.turn = saved.turn;
        this.castling = { ...saved.castling };
        this.enPassant = saved.enPassant;
    },

    applyMove(move) {
        const piece = this.board[move.from];
        const color = this.color(piece);

        if (!color || color !== this.turn) return false;

        this.board[move.to] = piece;
        this.board[move.from] = ".";

        if (move.enPassant) {
            this.board[move.to + (color === "white" ? 8 : -8)] = ".";
        }

        if (move.castle) {
            const row = Math.floor(move.from / 8);
            const rookFrom = this.index(row, move.castle === "king" ? 7 : 0);
            const rookTo = this.index(row, move.castle === "king" ? 5 : 3);

            this.board[rookTo] = this.board[rookFrom];
            this.board[rookFrom] = ".";
        }

        if (piece.toLowerCase() === "p" &&
            (move.to < 8 || move.to >= 56)) {
            this.board[move.to] = color === "white" ? "Q" : "q";
        }

        this.enPassant = null;

        if (piece.toLowerCase() === "p" &&
            Math.abs(move.to - move.from) === 16) {
            this.enPassant = (move.to + move.from) / 2;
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

        if (piece.toLowerCase() === "r" && rights[move.from]) {
            this.castling[rights[move.from]] = false;
        }

        if (rights[move.to] &&
            this.board[move.to].toLowerCase() === "r") {
            this.castling[rights[move.to]] = false;
        }

        this.turn = color === "white" ? "black" : "white";
        return true;
    },

    legalMoves(from) {
        const color = this.color(this.board[from]);
        if (!color) return [];

        const saved = this.snapshot();
        this.turn = color;

        const moves = this.pseudoMoves(from).filter(move => {
            this.applyMove(move);
            const legal = !this.inCheck(color);
            this.restore(saved);
            this.turn = color;
            return legal;
        });

        this.restore(saved);
        return moves;
    },

    allLegalMoves(color = this.turn) {
        const moves = [];

        for (let i = 0; i < 64; i++) {
            if (this.color(this.board[i]) === color) {
                moves.push(...this.legalMoves(i));
            }
        }

        return moves;
    },

    click(square) {
        if (!Number.isInteger(square) || square < 0 || square >= 64) return;

        const piece = this.board[square];

        if (this.selected === null) {
            if (this.color(piece) === this.turn) {
                this.selected = square;
            }
            this.draw();
            return;
        }

        if (square === this.selected) {
            this.selected = null;
            this.draw();
            return;
        }

        const move = this.legalMoves(this.selected)
            .find(m => m.to === square);

        if (move) {
            this.history.push(this.snapshot());
            this.applyMove(move);
            this.selected = null;
            this.draw();
            return;
        }

        this.selected = this.color(piece) === this.turn ? square : null;
        this.draw();
    },

    undo() {
        if (!this.history.length) return;

        this.restore(this.history.pop());
        this.selected = null;
        this.draw();
    },

    draw() {
        const boardElement = document.getElementById("chessboard");
        if (!boardElement) return;

        const svg = document.getElementById("arrow-layer");

        boardElement.querySelectorAll(".square").forEach(square => square.remove());

        const flipped = typeof Board !== "undefined" && Board.flipped === true;

        for (let screenIndex = 0; screenIndex < 64; screenIndex++) {
            const logicalIndex = flipped ? 63 - screenIndex : screenIndex;
            const row = Math.floor(logicalIndex / 8);
            const col = logicalIndex % 8;
            const piece = this.board[logicalIndex];

            const square = document.createElement("button");
            square.type = "button";
            square.className = "square " + ((row + col) % 2 === 0 ? "light" : "dark");
            square.dataset.square = logicalIndex;

            if (this.selected === logicalIndex) {
                square.classList.add("selected");
            }

            if (this.selected !== null &&
                this.legalMoves(this.selected).some(m => m.to === logicalIndex)) {
                square.classList.add("legal");
            }

            if (piece !== ".") {
                if (window.Pieces && typeof Pieces.render === "function") {
                    square.appendChild(Pieces.render(piece));
                } else {
                    square.textContent = piece;
                }
            }

            square.addEventListener("click", event => {
                event.preventDefault();
                event.stopPropagation();
                this.click(logicalIndex);
            });

            if (svg) {
                boardElement.insertBefore(square, svg);
            } else {
                boardElement.appendChild(square);
            }
        }

        const status = document.getElementById("status");
        const moves = this.allLegalMoves();

        if (status) {
            if (this.inCheck()) {
                status.textContent = moves.length
                    ? this.turn + " is in check!"
                    : "Checkmate! " +
                        (this.turn === "white" ? "Black" : "White") + " wins!";
            } else {
                status.textContent = moves.length
                    ? this.turn + " to move"
                    : "Stalemate!";
            }
        }

        if (typeof ArrowSystem !== "undefined") {
            ArrowSystem.refresh();
        }
    }
};

window.Game = Game;

window.addEventListener("DOMContentLoaded", () => Game.init());
