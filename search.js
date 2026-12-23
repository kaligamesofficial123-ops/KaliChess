// KaliChess Search Engine
// Version 0.1.0

const Search = {

    maxDepth: 3,

    nodes: 0,

    minimax(position, depth, alpha, beta, maximizing, getMoves, evaluate, makeMove) {

        this.nodes++;

        if (depth === 0) {
            return evaluate(position);
        }

        const moves = getMoves(position);

        if (!moves.length) {
            return evaluate(position);
        }

        if (maximizing) {
            let best = -Infinity;

            for (const move of moves) {
                const next = makeMove(position, move);

                const score = this.minimax(
                    next,
                    depth - 1,
                    alpha,
                    beta,
                    false,
                    getMoves,
                    evaluate,
                    makeMove
                );

                best = Math.max(best, score);
                alpha = Math.max(alpha, score);

                if (beta <= alpha) break;
            }

            return best;
        }

        let best = Infinity;

        for (const move of moves) {
            const next = makeMove(position, move);

            const score = this.minimax(
                next,
                depth - 1,
                alpha,
                beta,
                true,
                getMoves,
                evaluate,
                makeMove
            );

            best = Math.min(best, score);
            beta = Math.min(beta, score);

            if (beta <= alpha) break;
        }

        return best;
    }

};

console.log("KaliChess Search loaded!");
