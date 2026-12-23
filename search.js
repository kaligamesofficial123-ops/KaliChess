
const Search = {
    nodes: 0,
    maxDepth: 4,

    minimax(game, depth, alpha, beta, maximizing) {
        this.nodes++;

        const moves = game.allLegalMoves();

        if (depth === 0 || moves.length === 0) {
            if (moves.length === 0 && game.inCheck(game.turn)) {
                return maximizing ? -100000 : 100000;
            }
            return game.evaluateBoard();
        }

        if (maximizing) {
            let best = -Infinity;

            for (const move of moves) {
                const saved = game.snapshot();
                game.applyMove(move);

                const score = this.minimax(
                    game, depth - 1, alpha, beta, false
                );

                game.restore(saved);
                best = Math.max(best, score);
                alpha = Math.max(alpha, best);

                if (beta <= alpha) break;
            }

            return best;
        } else {
            let best = Infinity;

            for (const move of moves) {
                const saved = game.snapshot();
                game.applyMove(move);

                const score = this.minimax(
                    game, depth - 1, alpha, beta, true
                );

                game.restore(saved);
                best = Math.min(best, score);
                beta = Math.min(beta, best);

                if (beta <= alpha) break;
            }

            return best;
        }
    },

    findBestMove(game, depth = this.maxDepth) {
        this.nodes = 0;

        const moves = game.allLegalMoves();
        if (!moves.length) return null;

        let bestMove = null;
        let bestScore = -Infinity;
        let alpha = -Infinity;
        const beta = Infinity;

        for (const move of moves) {
            const saved = game.snapshot();
            game.applyMove(move);

            const score = this.minimax(
                game, depth - 1, alpha, beta, false
            );

            game.restore(saved);

            if (score > bestScore) {
                bestScore = score;
                bestMove = move;
            }

            alpha = Math.max(alpha, bestScore);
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
