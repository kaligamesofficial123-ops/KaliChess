// KaliChess Engine
// Version 0.1.0

const KaliChess = {

    name: "KaliChess",
    version: "0.1.0",

    pieceValues: {
        p: 100,
        n: 320,
        b: 330,
        r: 500,
        q: 900,
        k: 20000
    },

    evaluate(board) {
        let score = 0;

        for (let square of board) {
            if (!square || square === ".") continue;

            const piece = square.toLowerCase();
            const value = this.pieceValues[piece] || 0;

            score += square === piece
                ? -value
                : value;
        }

        return score;
    }

};

console.log("KaliChess Engine initialized!");
