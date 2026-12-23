// KaliChess Game Review
// Version 0.1.0

const Review = {

    classifyMove(bestScore, playedScore, context = {}) {

        const loss = bestScore - playedScore;

        if (context.book) {
            return "Book";
        }

        if (context.brilliant) {
            return "Brilliant";
        }

        if (loss <= 0) return "Best";
        if (loss <= 10) return "Excellent";
        if (loss <= 30) return "Good";
        if (loss <= 60) return "Inaccuracy";
        if (loss <= 120) return "Mistake";

        return "Blunder";
    },

    explain(classification) {

        const explanations = {
            Brilliant: "An exceptional tactical move.",
            Great: "A particularly strong move.",
            Best: "The engine's top move.",
            Excellent: "A very strong move.",
            Good: "A sound move.",
            Book: "A recognized opening move.",
            Inaccuracy: "A small positional error.",
            Mistake: "A significant error.",
            Miss: "A missed opportunity.",
            Blunder: "A major mistake."
        };

        return explanations[classification] || "Move analyzed.";
    }

};

console.log("KaliChess Review loaded!");
