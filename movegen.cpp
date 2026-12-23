
#include <vector>
#include <cmath>

struct ChessMove {
    int from;
    int to;
    char promotion = 0;
    bool capture = false;
};

class MoveGenerator {
private:
    static bool inside(int row, int col) {
        return row >= 0 && row < 8 &&
               col >= 0 && col < 8;
    }

    static bool friendly(char piece, bool white) {
        if (piece == '.') return false;

        return white
            ? piece >= 'A' && piece <= 'Z'
            : piece >= 'a' && piece <= 'z';
    }

    static void addMove(
        const ChessBoard& board,
        std::vector<ChessMove>& moves,
        int from,
        int row,
        int col,
        bool white
    ) {
        if (!inside(row, col)) return;

        int to = row * 8 + col;
        char target = board.get(to);

        if (friendly(target, white)) return;

        moves.push_back({
            from,
            to,
            0,
            target != '.'
        });
    }

public:
    static std::vector<ChessMove> generatePseudoLegalMoves(
        const ChessBoard& board,
        bool white
    ) {
        std::vector<ChessMove> moves;

        const int knightOffsets[8][2] = {
            {-2,-1},{-2,1},{-1,-2},{-1,2},
            {1,-2},{1,2},{2,-1},{2,1}
        };

        const int kingOffsets[8][2] = {
            {-1,-1},{-1,0},{-1,1},
            {0,-1},{0,1},
            {1,-1},{1,0},{1,1}
        };

        const int directions[8][2] = {
            {-1,0},{1,0},{0,-1},{0,1},
            {-1,-1},{-1,1},{1,-1},{1,1}
        };

        for (int from = 0; from < 64; ++from) {
            char piece = board.get(from);

            if (piece == '.') continue;

            bool pieceWhite = piece >= 'A' && piece <= 'Z';

            if (pieceWhite != white) continue;

            char type = piece;

            if (type >= 'a' && type <= 'z') {
                type -= 32;
            }

            int row = from / 8;
            int col = from % 8;

            if (type == 'P') {
                int direction = white ? -1 : 1;
                int startRow = white ? 6 : 1;
                int nextRow = row + direction;

                if (inside(nextRow, col)) {
                    int next = nextRow * 8 + col;

                    if (board.empty(next)) {
                        if (nextRow == 0 || nextRow == 7) {
                            moves.push_back({
                                from, next, 'Q', false
                            });
                        } else {
                            moves.push_back({
                                from, next, 0, false
                            });
                        }

                        int doubleRow = row + 2 * direction;

                        if (
                            row == startRow &&
                            board.empty(doubleRow * 8 + col)
                        ) {
                            moves.push_back({
                                from,
                                doubleRow * 8 + col,
                                0,
                                false
                            });
                        }
                    }

                    for (int dc : {-1, 1}) {
                        int targetCol = col + dc;

                        if (!inside(nextRow, targetCol)) continue;

                        int to = nextRow * 8 + targetCol;
                        char target = board.get(to);

                        if (
                            target != '.' &&
                            !friendly(target, white)
                        ) {
                            moves.push_back({
                                from,
                                to,
                                (nextRow == 0 || nextRow == 7)
                                    ? 'Q' : 0,
                                true
                            });
                        }
                    }
                }
            }

            else if (type == 'N') {
                for (const auto& offset : knightOffsets) {
                    addMove(
                        board, moves, from,
                        row + offset[0],
                        col + offset[1],
                        white
                    );
                }
            }

            else if (type == 'K') {
                for (const auto& offset : kingOffsets) {
                    addMove(
                        board, moves, from,
                        row + offset[0],
                        col + offset[1],
                        white
                    );
                }
            }

            else if (
                type == 'B' ||
                type == 'R' ||
                type == 'Q'
            ) {
                for (int d = 0; d < 8; ++d) {
                    bool diagonal = d >= 4;

                    if (type == 'B' && !diagonal) continue;
                    if (type == 'R' && diagonal) continue;

                    int r = row + directions[d][0];
                    int c = col + directions[d][1];

                    while (inside(r, c)) {
                        int to = r * 8 + c;
                        char target = board.get(to);

                        if (friendly(target, white)) break;

                        moves.push_back({
                            from,
                            to,
                            0,
                            target != '.'
                        });

                        if (target != '.') break;

                        r += directions[d][0];
                        c += directions[d][1];
                    }
                }
            }
        }

        return moves;
    }
};
