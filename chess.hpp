
#pragma once

#include <array>
#include <vector>
#include <string>

struct Move {
    int from = -1;
    int to = -1;
    char promotion = 0;
    bool enPassant = false;
    bool castle = false;
};

class KaliChessEngine {
public:
    std::array<char, 64> board{};

    bool whiteToMove = true;

    bool castleWK = true;
    bool castleWQ = true;
    bool castleBK = true;
    bool castleBQ = true;

    int enPassantSquare = -1;
    int halfmoveClock = 0;
    int fullmoveNumber = 1;

    std::vector<std::string> positionHistory;

    KaliChessEngine();

    void reset();
    static bool inside(int row, int col);
    static bool whitePiece(char p);
    static bool blackPiece(char p);
    static bool friendly(char p, bool white);

    int findKing(bool white) const;
    bool isAttacked(int square, bool byWhite) const;
    bool inCheck(bool white) const;

    void addPawnMove(
        std::vector<Move>& moves,
        int from,
        int to,
        bool capture,
        bool enPassant = false
    ) const;

    std::vector<Move> pseudoMoves() const;
    void addCastlingMoves(std::vector<Move>& moves) const;

    bool makeMove(const Move& move);
    void makeMoveWithoutHistory(const Move& move);

    std::vector<Move> legalMoves() const;

    std::string positionKey() const;

    bool checkmate() const;
    bool stalemate() const;

    void printBoard() const;
    void start();
};
