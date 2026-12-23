
#include <iostream>
#include <string>
#include <vector>
#include <array>
#include <cctype>

using namespace std;

class KaliChessEngine {
private:
    array<char, 64> board;
    bool whiteToMove;

public:
    KaliChessEngine() {
        string start =
            "rnbqkbnr"
            "pppppppp"
            "........"
            "........"
            "........"
            "........"
            "PPPPPPPP"
            "RNBQKBNR";

        for (int i = 0; i < 64; i++) {
            board[i] = start[i];
        }

        whiteToMove = true;
    }

    void printBoard() {
        cout << "\n";

        for (int row = 0; row < 8; row++) {
            cout << 8 - row << " ";

            for (int col = 0; col < 8; col++) {
                cout << board[row * 8 + col] << " ";
            }

            cout << "\n";
        }

        cout << "  a b c d e f g h\n";
        cout << (whiteToMove ? "White" : "Black")
             << " to move\n\n";
    }

    int evaluate() {
        const int values[6] = {
            100, 320, 330, 500, 900, 20000
        };

        int score = 0;

        for (char piece : board) {
            if (piece == '.') continue;

            char type = static_cast<char>(
                tolower(static_cast<unsigned char>(piece))
            );

            int index = 0;

            switch (type) {
                case 'p': index = 0; break;
                case 'n': index = 1; break;
                case 'b': index = 2; break;
                case 'r': index = 3; break;
                case 'q': index = 4; break;
                case 'k': index = 5; break;
            }

            int value = values[index];

            score += isupper(
                static_cast<unsigned char>(piece)
            ) ? value : -value;
        }

        return whiteToMove ? score : -score;
    }

    void start() {
        cout << "KaliChess Engine\n";
        cout << "Version 3.0 - C++ Core\n";

        printBoard();

        cout << "Material evaluation: "
             << evaluate() << "\n";
    }
};

int main() {
    KaliChessEngine engine;
    engine.start();

    return 0;
}
