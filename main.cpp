
#include <iostream>
#include <vector>
#include <string>
#include <array>
#include <cctype>
#include <algorithm>

using namespace std;

struct Move {
    int from;
    int to;
    char promotion = 0;
    bool enPassant = false;
    bool castle = false;
};

class KaliChessEngine {
public:
    array<char, 64> board{};
    bool whiteToMove = true;

    bool castleWK = true;
    bool castleWQ = true;
    bool castleBK = true;
    bool castleBQ = true;

    int enPassantSquare = -1;
    int halfmoveClock = 0;
    int fullmoveNumber = 1;

    vector<string> positionHistory;

    KaliChessEngine() {
        reset();
    }

    void reset() {
        string start =
            "rnbqkbnr"
            "pppppppp"
            "........"
            "........"
            "........"
            "........"
            "PPPPPPPP"
            "RNBQKBNR";

        copy(start.begin(), start.end(), board.begin());

        whiteToMove = true;

        castleWK = castleWQ = true;
        castleBK = castleBQ = true;

        enPassantSquare = -1;
        halfmoveClock = 0;
        fullmoveNumber = 1;

        positionHistory.clear();
        positionHistory.push_back(positionKey());
    }

    static bool inside(int row, int col) {
        return row >= 0 && row < 8 &&
               col >= 0 && col < 8;
    }

    static bool whitePiece(char p) {
        return p >= 'A' && p <= 'Z';
    }

    static bool blackPiece(char p) {
        return p >= 'a' && p <= 'z';
    }

    static bool friendly(char p, bool white) {
        return white ? whitePiece(p) : blackPiece(p);
    }

    static char oppositeColor(char p) {
        if (whitePiece(p)) return char(p + 32);
        if (blackPiece(p)) return char(p - 32);
        return '.';
    }

    int findKing(bool white) const {
        char king = white ? 'K' : 'k';

        for (int i = 0; i < 64; i++) {
            if (board[i] == king) return i;
        }

        return -1;
    }

    bool isAttacked(int square, bool byWhite) const {
        int row = square / 8;
        int col = square % 8;

        int pawnDirection = byWhite ? 1 : -1;

        for (int dc : {-1, 1}) {
            int r = row + pawnDirection;
            int c = col + dc;

            if (!inside(r, c)) continue;

            char p = board[r * 8 + c];

            if (p == (byWhite ? 'P' : 'p')) {
                return true;
            }
        }

        const int knightMoves[8][2] = {
            {-2,-1},{-2,1},{-1,-2},{-1,2},
            {1,-2},{1,2},{2,-1},{2,1}
        };

        for (auto& d : knightMoves) {
            int r = row + d[0];
            int c = col + d[1];

            if (!inside(r, c)) continue;

            if (board[r * 8 + c] == (byWhite ? 'N' : 'n')) {
                return true;
            }
        }

        const int directions[8][2] = {
            {-1,0},{1,0},{0,-1},{0,1},
            {-1,-1},{-1,1},{1,-1},{1,1}
        };

        for (int d = 0; d < 8; d++) {
            int r = row + directions[d][0];
            int c = col + directions[d][1];
            int distance = 1;

            while (inside(r, c)) {
                char p = board[r * 8 + c];

                if (p != '.') {
                    if (friendly(p, byWhite)) {
                        char type = char(tolower(p));

                        if (
                            type == 'q' ||
                            (d < 4 && type == 'r') ||
                            (d >= 4 && type == 'b') ||
                            (distance == 1 && type == 'k')
                        ) {
                            return true;
                        }
                    }

                    break;
                }

                r += directions[d][0];
                c += directions[d][1];
                distance++;
            }
        }

        return false;
    }

    bool inCheck(bool white) const {
        int king = findKing(white);

        if (king == -1) return true;

        return isAttacked(king, !white);
    }

    void addPawnMove(
        vector<Move>& moves,
        int from,
        int to,
        bool capture,
        bool enPassant = false
    ) const {
        int row = to / 8;

        if (row == 0 || row == 7) {
            for (char promotion : {'q', 'r', 'b', 'n'}) {
                moves.push_back({
                    from, to, promotion, enPassant, false
                });
            }
        } else {
            moves.push_back({
                from, to, 0, enPassant, false
            });
        }
    }

    vector<Move> pseudoMoves() const {
        vector<Move> moves;

        const int knightMoves[8][2] = {
            {-2,-1},{-2,1},{-1,-2},{-1,2},
            {1,-2},{1,2},{2,-1},{2,1}
        };

        const int directions[8][2] = {
            {-1,0},{1,0},{0,-1},{0,1},
            {-1,-1},{-1,1},{1,-1},{1,1}
        };

        for (int from = 0; from < 64; from++) {
            char piece = board[from];

            if (piece == '.') continue;
            if (whitePiece(piece) != whiteToMove) continue;

            char type = char(tolower(piece));

            int row = from / 8;
            int col = from % 8;

            if (type == 'p') {
                int dir = whiteToMove ? -1 : 1;
                int nextRow = row + dir;

                if (inside(nextRow, col)) {
                    int to = nextRow * 8 + col;

                    if (board[to] == '.') {
                        addPawnMove(moves, from, to, false);

                        int startRow = whiteToMove ? 6 : 1;
                        int doubleRow = row + 2 * dir;

                        if (
                            row == startRow &&
                            board[doubleRow * 8 + col] == '.'
                        ) {
                            moves.push_back({
                                from,
                                doubleRow * 8 + col
                            });
                        }
                    }

                    for (int dc : {-1, 1}) {
                        int targetCol = col + dc;

                        if (!inside(nextRow, targetCol)) continue;

                        int target = nextRow * 8 + targetCol;
                        char victim = board[target];

                        if (
                            victim != '.' &&
                            !friendly(victim, whiteToMove)
                        ) {
                            addPawnMove(moves, from, target, true);
                        }

                        if (
                            target == enPassantSquare &&
                            victim == '.'
                        ) {
                            int captured = target + (whiteToMove ? 8 : -8);

                            if (
                                board[captured] ==
                                (whiteToMove ? 'p' : 'P')
                            ) {
                                addPawnMove(
                                    moves, from, target, true, true
                                );
                            }
                        }
                    }
                }
            }

            else if (type == 'n') {
                for (auto& d : knightMoves) {
                    int r = row + d[0];
                    int c = col + d[1];

                    if (!inside(r, c)) continue;

                    int to = r * 8 + c;

                    if (!friendly(board[to], whiteToMove)) {
                        moves.push_back({from, to});
                    }
                }
            }

            else if (
                type == 'b' ||
                type == 'r' ||
                type == 'q' ||
                type == 'k'
            ) {
                for (int d = 0; d < 8; d++) {
                    bool diagonal = d >= 4;

                    if (type == 'b' && !diagonal) continue;
                    if (type == 'r' && diagonal) continue;

                    int r = row + directions[d][0];
                    int c = col + directions[d][1];

                    while (inside(r, c)) {
                        int to = r * 8 + c;

                        if (friendly(board[to], whiteToMove)) break;

                        if (tolower(board[to]) == 'k') break;

                        moves.push_back({from, to});

                        if (board[to] != '.' || type == 'k') break;

                        r += directions[d][0];
                        c += directions[d][1];
                    }
                }
            }
        }

        addCastlingMoves(moves);

        return moves;
    }

    void addCastlingMoves(vector<Move>& moves) const {
        if (inCheck(whiteToMove)) return;

        int row = whiteToMove ? 7 : 0;
        char rook = whiteToMove ? 'R' : 'r';
        int king = row * 8 + 4;

        if (board[king] != (whiteToMove ? 'K' : 'k')) return;

        bool kingSide = whiteToMove ? castleWK : castleBK;
        bool queenSide = whiteToMove ? castleWQ : castleBQ;

        if (
            kingSide &&
            board[row * 8 + 7] == rook &&
            board[row * 8 + 5] == '.' &&
            board[row * 8 + 6] == '.' &&
            !isAttacked(row * 8 + 5, !whiteToMove) &&
            !isAttacked(row * 8 + 6, !whiteToMove)
        ) {
            moves.push_back({
                king, row * 8 + 6, 0, false, true
            });
        }

        if (
            queenSide &&
            board[row * 8] == rook &&
            board[row * 8 + 1] == '.' &&
            board[row * 8 + 2] == '.' &&
            board[row * 8 + 3] == '.' &&
            !isAttacked(row * 8 + 3, !whiteToMove) &&
            !isAttacked(row * 8 + 2, !whiteToMove)
        ) {
            moves.push_back({
                king, row * 8 + 2, 0, false, true
            });
        }
    }

    bool makeMove(const Move& move) {
        if (move.from < 0 || move.from >= 64 ||
            move.to < 0 || move.to >= 64) return false;

        char piece = board[move.from];

        if (piece == '.' || whitePiece(piece) != whiteToMove) {
            return false;
        }

        char captured = board[move.to];

        board[move.to] = move.promotion
            ? (whiteToMove
                ? char(toupper(move.promotion))
                : move.promotion)
            : piece;

        board[move.from] = '.';

        if (move.enPassant) {
            board[move.to + (whiteToMove ? 8 : -8)] = '.';
        }

        if (move.castle) {
            int row = move.from / 8;

            int rookFrom = move.to > move.from
                ? row * 8 + 7
                : row * 8;

            int rookTo = move.to > move.from
                ? row * 8 + 5
                : row * 8 + 3;

            board[rookTo] = board[rookFrom];
            board[rookFrom] = '.';
        }

        if (piece == 'K') castleWK = castleWQ = false;
        if (piece == 'k') castleBK = castleBQ = false;

        if (move.from == 63 || move.to == 63) castleWK = false;
        if (move.from == 56 || move.to == 56) castleWQ = false;
        if (move.from == 7 || move.to == 7) castleBK = false;
        if (move.from == 0 || move.to == 0) castleBQ = false;

        enPassantSquare = -1;

        if (
            tolower(piece) == 'p' &&
            abs(move.to - move.from) == 16
        ) {
            enPassantSquare = (move.to + move.from) / 2;
        }

        if (tolower(piece) == 'p' || captured != '.' || move.enPassant) {
            halfmoveClock = 0;
        } else {
            halfmoveClock++;
        }

        if (!whiteToMove) fullmoveNumber++;

        whiteToMove = !whiteToMove;

        positionHistory.push_back(positionKey());

        return true;
    }

    vector<Move> legalMoves() const {
        vector<Move> legal;

        for (const Move& move : pseudoMoves()) {
            KaliChessEngine test = *this;

            test.makeMoveWithoutHistory(move);

            if (!test.inCheck(whiteToMove)) {
                legal.push_back(move);
            }
        }

        return legal;
    }

    void makeMoveWithoutHistory(const Move& move) {
        positionHistory.clear();

        char piece = board[move.from];
        char captured = board[move.to];

        board[move.to] = move.promotion
            ? (whiteToMove
                ? char(toupper(move.promotion))
                : move.promotion)
            : piece;

        board[move.from] = '.';

        if (move.enPassant) {
            board[move.to + (whiteToMove ? 8 : -8)] = '.';
        }

        if (move.castle) {
            int row = move.from / 8;
            int rookFrom = move.to > move.from ? row * 8 + 7 : row * 8;
            int rookTo = move.to > move.from ? row * 8 + 5 : row * 8 + 3;

            board[rookTo] = board[rookFrom];
            board[rookFrom] = '.';
        }

        if (piece == 'K') castleWK = castleWQ = false;
        if (piece == 'k') castleBK = castleBQ = false;

        if (move.from == 63 || move.to == 63) castleWK = false;
        if (move.from == 56 || move.to == 56) castleWQ = false;
        if (move.from == 7 || move.to == 7) castleBK = false;
        if (move.from == 0 || move.to == 0) castleBQ = false;

        enPassantSquare = -1;

        if (tolower(piece) == 'p' && abs(move.to - move.from) == 16) {
            enPassantSquare = (move.to + move.from) / 2;
        }

        whiteToMove = !whiteToMove;
    }

    string positionKey() const {
        string key(board.begin(), board.end());

        key += whiteToMove ? "w" : "b";

        key += castleWK ? "K" : "";
        key += castleWQ ? "Q" : "";
        key += castleBK ? "k" : "";
        key += castleBQ ? "q" : "";

        key += ":" + to_string(enPassantSquare);

        return key;
    }

    bool checkmate() const {
        return inCheck(whiteToMove) && legalMoves().empty();
    }

    bool stalemate() const {
        return !inCheck(whiteToMove) && legalMoves().empty();
    }

    void printBoard() const {
        cout << "\n";

        for (int r = 0; r < 8; r++) {
            cout << 8 - r << " ";

            for (int c = 0; c < 8; c++) {
                cout << board[r * 8 + c] << " ";
            }

            cout << "\n";
        }

        cout << "  a b c d e f g h\n";
        cout << (whiteToMove ? "White" : "Black") << " to move\n";
    }

    void start() {
        cout << "KaliChess Engine - C++ Rules Core\n";

        printBoard();

        cout << "\nLegal moves: " << legalMoves().size() << "\n";

        if (checkmate()) cout << "Checkmate!\n";
        else if (stalemate()) cout << "Stalemate!\n";
        else if (inCheck(whiteToMove)) cout << "Check!\n";
    }
};

int main() {
    KaliChessEngine engine;
    engine.start();

    return 0;
}
