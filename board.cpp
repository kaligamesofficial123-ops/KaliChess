
#include <array>
#include <string>
#include <iostream>
#include <cctype>

class ChessBoard {
public:
    std::array<char, 64> squares{};

    ChessBoard() {
        reset();
    }

    void reset() {
        const std::string startingPosition =
            "rnbqkbnr"
            "pppppppp"
            "........"
            "........"
            "........"
            "........"
            "PPPPPPPP"
            "RNBQKBNR";

        for (int i = 0; i < 64; ++i) {
            squares[i] = startingPosition[i];
        }
    }

    char get(int square) const {
        if (square < 0 || square >= 64) {
            return '.';
        }

        return squares[square];
    }

    void set(int square, char piece) {
        if (square < 0 || square >= 64) {
            return;
        }

        squares[square] = piece;
    }

    bool empty(int square) const {
        return get(square) == '.';
    }

    bool isWhite(char piece) const {
        return piece != '.' &&
               std::isupper(
                   static_cast<unsigned char>(piece)
               );
    }

    bool isBlack(char piece) const {
        return piece != '.' &&
               std::islower(
                   static_cast<unsigned char>(piece)
               );
    }

    void print() const {
        std::cout << "\n";

        for (int row = 0; row < 8; ++row) {
            std::cout << 8 - row << " ";

            for (int col = 0; col < 8; ++col) {
                std::cout << squares[row * 8 + col]
                          << " ";
            }

            std::cout << "\n";
        }

        std::cout << "  a b c d e f g h\n\n";
    }
};
