// KaliChess Position Evaluator
// Version 0.1.0

const Evaluator = {

    values: {
        p: 100,
        n: 320,
        b: 330,
        r: 500,
        q: 900,
        k: 20000
    },

    evaluate(board) {
        let score = 0;

        for (let i = 0; i < 64; i++) {
            const piece = board[i];

            if (!piece || piece === ".") continue;

            const value = this.values[piece.toLowerCase()] || 0;

            if (piece === piece.toUpperCase()) {
                score += value;
            } else {
                score -= value;
            }
        }

        return score;
    },

    getAdvantage(score) {
        if (score > 300) return "White is significantly better";
        if (score > 100) return "White is better";
        if (score < -300) return "Black is significantly better";
        if (score < -100) return "Black is better";

        return "Position is approximately equal";
    }

};

console.log("KaliChess Evaluator loaded!");
