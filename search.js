
const Search = {
    nodes: 0,
    maxDepth: 4,

    negamax(game, depth, alpha, beta) {
        this.nodes++;

        const moves = game.allLegalMoves();

        if (moves.length === 0) {
            if (game.inCheck()) return -100000 - depth;
            return 0;
        }

        if (depth === 0) {
            return game.evaluateBoard();
        }

        let bestScore = -Infinity;

        for (const move of moves) {
            const saved = game.snapshot();
            game.applyMove(move);

            const score = -this.negamax(
                game,
                depth - 1,
                -beta,
                -alpha
            );

            game.restore(saved);

            bestScore = Math.max(bestScore, score);
            alpha = Math.max(alpha, score);

            if (alpha >= beta) break;
        }

        return bestScore;
    },

    findBestMove(game, depth = this.maxDepth) {
        this.nodes = 0;

        const moves = game.allLegalMoves();
        if (moves.length === 0) return null;

        let bestMove = null;
        let bestScore = -Infinity;
        let alpha = -Infinity;
        const beta = Infinity;

        for (const move of moves) {
            const saved = game.snapshot();
            game.applyMove(move);

            const score = -this.negamax(
                game,
                depth - 1,
                -beta,
                -alpha
            );

            game.restore(saved);

            if (score > bestScore) {
                bestScore = score;
                bestMove = move;
            }

            alpha = Math.max(alpha, score);
        }

        return {
            move: bestMove,
            score: bestScore,
            depth,
            nodes: this.nodes
        };
    }
};

window.Search = Search;
