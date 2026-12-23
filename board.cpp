
#include "chess.hpp"

#include <algorithm>
#include <cctype>

KaliChessEngine::KaliChessEngine() {
    reset();
}

void KaliChessEngine::reset() {
    const std::string start =
        "rnbqkbnr"
        "pppppppp"
        "........"
        "........"
        "........"
        "........"
        "PPPPPPPP"
        "RNBQKBNR";

    std::copy(start.begin(), start.end(), board.begin());

    whiteToMove = true;

    castleWK = true;
    castleWQ = true;
    castleBK = true;
    castleBQ = true;

    enPassantSquare = -1;
    halfmoveClock = 0;
    fullmoveNumber = 1;

    positionHistory.clear();
    positionHistory.push_back(positionKey());
}

bool KaliChessEngine::inside(int row, int col) {
    return row >= 0 && row < 8 &&
           col >= 0 && col < 8;
}

bool KaliChessEngine::whitePiece(char p) {
    return p >= 'A' && p <= 'Z';
}

bool KaliChessEngine::blackPiece(char p) {
    return p >= 'a' && p <= 'z';
}

bool KaliChessEngine::friendly(char p, bool white) {
    return white ? whitePiece(p) : blackPiece(p);
}

int KaliChessEngine::findKing(bool white) const {
    const char king = white ? 'K' : 'k';

    for (int i = 0; i < 64; ++i) {
        if (board[i] == king) return i;
    }

    return -1;
}

void KaliChessEngine::printBoard() const {
    for (int row = 0; row < 8; ++row) {
        std::cout << 8 - row << " ";

        for (int col = 0; col < 8; ++col) {
            std::cout << board[row * 8 + col] << " ";
        }

        std::cout << "\n";
    }

    std::cout << "  a b c d e f g h\n";
    std::cout << (whiteToMove ? "White" : "Black")
              << " to move\n";
}
