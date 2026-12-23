
const KCE = {
    name: "KaliChess Engine",
    version: "1.0",
    maxDepth: 6,
    nodes: 0,
    table: new Map(),
    tableLimit: 200000,

    INF: 100000000,
    MATE: 1000000,

    pieceValues: {
        P: 100, N: 320, B: 335,
        R: 500, Q: 900, K: 20000,
        p: -100, n: -320, b: -335,
        r: -500, q: -900, k: -20000
    },

    positionKey(game) {
        return game.board.join("") + "|" + game.turn;
    },

    evaluate(game) {
        let score = 0;

        for (let i = 0; i < 64; i++) {
            const piece = game.board[i];
            if (piece === ".") continue;

            score += this.pieceValues[piece] || 0;

            const row = Math.floor(i / 8);
            const col = i % 8;
            const center = 7 - (
                Math.abs(3.5 - row) +
                Math.abs(3.5 - col)
            );

            if ("NnBb".includes(piece)) {
                score += (piece === piece.toUpperCase() ? 1 : -1)
                    * center * 5;
            }

            if (piece === "P") score += (6 - row) * 8;
            if (piece === "p") score -= (row - 1) * 8;
        }

        return game.turn === "white" ? score : -score;
    },

    orderMoves(game, moves, ttMove) {
        return moves.slice().sort((a, b) => {
            const score = move => {
                let value = 0;

                if (ttMove &&
                    move.from === ttMove.from &&
                    move.to === ttMove.to) value += 100000;

                const captured = game.board[move.to];
                if (captured && captured !== ".") {
                    value += 10000 +
                        Math.abs(this.pieceValues[captured] || 0);
                }

                return value;
            };

            return score(b) - score(a);
        });
    },

    quiescence(game, alpha, beta, ply = 0) {
        this.nodes++;

        const standPat = this.evaluate(game);

        if (standPat >= beta) return beta;
        if (standPat > alpha) alpha = standPat;
        if (ply >= 8) return alpha;

        const moves = game.allLegalMoves();

        const captures = moves.filter(move =>
            game.board[move.to] !== "."
        );

        for (const move of captures) {
            const saved = game.snapshot();
            game.applyMove(move);

            const score = -this.quiescence(
                game, -beta, -alpha, ply + 1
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
            return this.quiescence(game, alpha, beta);
        }

        const key = this.positionKey(game);
        const cached = this.table.get(key);

        if (cached && cached.depth >= depth) {
            if (cached.flag === "exact") return cached.score;
            if (cached.flag === "lower" && cached.score >= beta)
                return cached.score;
            if (cached.flag === "upper" && cached.score <= alpha)
                return cached.score;
        }

        const originalAlpha = alpha;
        const moves = game.allLegalMoves();

        if (moves.length === 0) {
            return game.inCheck() ? -this.MATE + ply : 0;
        }

        const ordered = this.orderMoves(
            game, moves, cached && cached.bestMove
        );

        let bestScore = -this.INF;
        let bestMove = null;

        for (const move of ordered) {
            const saved = game.snapshot();
            game.applyMove(move);

            const score = -this.search(
                game, depth - 1, -beta, -alpha, ply + 1
            );

            game.restore(saved);

            if (score > bestScore) {
                bestScore = score;
                bestMove = move;
            }

            if (score > alpha) alpha = score;
            if (alpha >= beta) break;
        }

        let flag = "exact";
        if (bestScore <= originalAlpha) flag = "upper";
        else if (bestScore >= beta) flag = "lower";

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

        const legalMoves = game.allLegalMoves();

        if (!legalMoves.length) return null;

        let bestMove = null;
        let bestScore = -this.INF;

        for (let depth = 1; depth <= requestedDepth; depth++) {
            let iterationMove = bestMove;
            let iterationScore = -this.INF;
            let alpha = -this.INF;
            const beta = this.INF;

            const moves = this.orderMoves(
                game, legalMoves, bestMove
            );

            for (const move of moves) {
                const saved = game.snapshot();
                game.applyMove(move);

                const score = -this.search(
                    game, depth - 1, -beta, -alpha, 1
                );

                game.restore(saved);

                if (score > iterationScore) {
                    iterationScore = score;
                    iterationMove = move;
                }

                if (score > alpha) alpha = score;
            }

            if (iterationMove) {
                bestMove = iterationMove;
                bestScore = iterationScore;
            }
        }

        return {
            move: bestMove,
            score: bestScore,
            depth: requestedDepth,
            nodes: this.nodes,
            engine: this.name
        };
    }
};

window.KCE = KCE;
