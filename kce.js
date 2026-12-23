
const KCE = {
    name: "KaliChess Engine",
    version: "2.0",

    maxDepth: 6,
    nodes: 0,

    INF: 100000000,
    MATE: 1000000,

    table: new Map(),
    tableLimit: 150000,

    killers: [],
    history: new Int32Array(4096),

    values: {
        p: 100,
        n: 320,
        b: 335,
        r: 500,
        q: 900,
        k: 20000
    },

    positionKey(game) {
        return [
            game.board.join(""),
            game.turn,
            game.castling.K ? "K" : "",
            game.castling.Q ? "Q" : "",
            game.castling.k ? "k" : "",
            game.castling.q ? "q" : "",
            game.enPassant === null ? "-" : game.enPassant
        ].join("|");
    },

    evaluate(game) {
        let score = 0;

        for (let i = 0; i < 64; i++) {
            const piece = game.board[i];

            if (piece === ".") continue;

            const color = piece === piece.toUpperCase() ? 1 : -1;
            const type = piece.toLowerCase();

            const row = Math.floor(i / 8);
            const col = i % 8;

            const advance = color === 1 ? 6 - row : row - 1;

            const center =
                7 - Math.abs(3.5 - row) -
                Math.abs(3.5 - col);

            let value = this.values[type];

            if (type === "p") {
                value += advance * 9;
                value += center * 2;
            }

            if (type === "n") {
                value += center * 12;
            }

            if (type === "b") {
                value += center * 6;
            }

            if (type === "r") {
                if (advance >= 6) value += 15;
            }

            if (type === "q") {
                value += center * 2;
            }

            if (type === "k") {
                if (game.turn === "white" && color === 1) {
                    value -= center * 3;
                }

                if (game.turn === "black" && color === -1) {
                    value -= center * 3;
                }
            }

            score += color * value;
        }

        return game.turn === "white" ? score : -score;
    },

    moveKey(move) {
        return move.from * 64 + move.to;
    },

    isCapture(game, move) {
        return (
            game.board[move.to] !== "." ||
            move.enPassant === true
        );
    },

    scoreMove(game, move, ttMove, ply) {
        let score = 0;

        if (
            ttMove &&
            move.from === ttMove.from &&
            move.to === ttMove.to
        ) {
            return 10000000;
        }

        if (this.isCapture(game, move)) {
            const victim = move.enPassant
                ? 100
                : this.values[game.board[move.to].toLowerCase()] || 0;

            const attacker =
                this.values[game.board[move.from].toLowerCase()] || 0;

            score += 100000 + victim * 10 - attacker;
        }

        if (move.castle) score += 500;

        if (move.promotion) score += 80000;

        const killers = this.killers[ply] || [];

        if (
            killers[0] &&
            killers[0].from === move.from &&
            killers[0].to === move.to
        ) score += 90000;

        if (
            killers[1] &&
            killers[1].from === move.from &&
            killers[1].to === move.to
        ) score += 80000;

        score += this.history[this.moveKey(move)];

        return score;
    },

    orderMoves(game, moves, ttMove, ply) {
        return moves.slice().sort((a, b) =>
            this.scoreMove(game, b, ttMove, ply) -
            this.scoreMove(game, a, ttMove, ply)
        );
    },

    rememberKiller(move, ply) {
        if (!this.killers[ply]) {
            this.killers[ply] = [];
        }

        const list = this.killers[ply];

        if (
            list[0] &&
            list[0].from === move.from &&
            list[0].to === move.to
        ) return;

        list.unshift({
            from: move.from,
            to: move.to
        });

        list.length = Math.min(list.length, 2);
    },

    quiescence(game, alpha, beta, ply = 0) {
        this.nodes++;

        const inCheck = game.inCheck();

        if (!inCheck) {
            const standPat = this.evaluate(game);

            if (standPat >= beta) return beta;

            if (standPat > alpha) alpha = standPat;
        }

        if (ply >= 10) {
            return inCheck ? this.evaluate(game) : alpha;
        }

        let moves = game.allLegalMoves();

        if (!moves.length) {
            if (inCheck) return -this.MATE + ply;
            return 0;
        }

        if (!inCheck) {
            moves = moves.filter(move =>
                this.isCapture(game, move) ||
                move.promotion
            );
        }

        moves = this.orderMoves(game, moves, null, ply);

        for (const move of moves) {
            const saved = game.snapshot();

            if (!game.applyMove(move)) {
                game.restore(saved);
                continue;
            }

            const score = -this.quiescence(
                game,
                -beta,
                -alpha,
                ply + 1
            );

            game.restore(saved);

            if (score >= beta) return beta;

            if (score > alpha) alpha = score;
        }

        return alpha;
    },

    search(game, depth, alpha, beta, ply = 0) {
        this.nodes++;

        if (depth <= 0) {
            return this.quiescence(game, alpha, beta, ply);
        }

        const key = this.positionKey(game);
        const originalAlpha = alpha;

        const cached = this.table.get(key);
        let ttMove = cached ? cached.bestMove : null;

        if (cached && cached.depth >= depth) {
            if (cached.flag === "exact") {
                return cached.score;
            }

            if (
                cached.flag === "lower" &&
                cached.score >= beta
            ) return cached.score;

            if (
                cached.flag === "upper" &&
                cached.score <= alpha
            ) return cached.score;
        }

        const moves = game.allLegalMoves();

        if (!moves.length) {
            return game.inCheck()
                ? -this.MATE + ply
                : 0;
        }

        const ordered = this.orderMoves(
            game,
            moves,
            ttMove,
            ply
        );

        let bestScore = -this.INF;
        let bestMove = null;

        for (const move of ordered) {
            const saved = game.snapshot();

            if (!game.applyMove(move)) {
                game.restore(saved);
                continue;
            }

            const score = -this.search(
                game,
                depth - 1,
                -beta,
                -alpha,
                ply + 1
            );

            game.restore(saved);

            if (score > bestScore) {
                bestScore = score;
                bestMove = move;
            }

            if (score > alpha) {
                alpha = score;
            }

            if (alpha >= beta) {
                if (!this.isCapture(game, move)) {
                    this.rememberKiller(move, ply);

                    this.history[this.moveKey(move)] +=
                        depth * depth;
                }

                break;
            }
        }

        let flag = "exact";

        if (bestScore <= originalAlpha) {
            flag = "upper";
        } else if (bestScore >= beta) {
            flag = "lower";
        }

        if (this.table.size >= this.tableLimit) {
            this.table.clear();
        }

        this.table.set(key, {
            depth,
            score: bestScore,
            flag,
            bestMove
        });

        return bestScore;
    },

    findBestMove(game, requestedDepth = this.maxDepth) {
        this.nodes = 0;
        this.table.clear();
        this.killers = [];
        this.history.fill(0);

        const legalMoves = game.allLegalMoves();

        if (!legalMoves.length) return null;

        let bestMove = null;
        let bestScore = -this.INF;
        let completedDepth = 0;

        for (
            let depth = 1;
            depth <= requestedDepth;
            depth++
        ) {
            let iterationMove = bestMove;
            let iterationScore = -this.INF;

            let alpha = -this.INF;
            const beta = this.INF;

            const ordered = this.orderMoves(
                game,
                legalMoves,
                bestMove,
                0
            );

            for (const move of ordered) {
                const saved = game.snapshot();

                if (!game.applyMove(move)) {
                    game.restore(saved);
                    continue;
                }

                const score = -this.search(
                    game,
                    depth - 1,
                    -beta,
                    -alpha,
                    1
                );

                game.restore(saved);

                if (score > iterationScore) {
                    iterationScore = score;
                    iterationMove = move;
                }

                if (score > alpha) {
                    alpha = score;
                }
            }

            if (iterationMove) {
                bestMove = iterationMove;
                bestScore = iterationScore;
                completedDepth = depth;
            }
        }

        const result = {
            move: bestMove,
            score: bestScore,
            depth: completedDepth,
            nodes: this.nodes,
            engine: this.name
        };

        console.log("KCE RESULT:", result);

        return result;
    }
};

window.KCE = KCE;
