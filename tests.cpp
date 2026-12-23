
#include <iostream>
#include <cassert>
#include <vector>
#include <string>

#define main kalichess_original_main
#include "main.cpp"
#undef main

using namespace std;

int main() {
    KaliChessEngine game;

    cout << "=== KALICHESS RULE TESTS ===\n";

    // Test 1: Starting position
    game.reset();
    assert(game.legalMoves().size() == 20);
    cout << "PASS: Starting position has 20 legal moves\n";

    // Test 2: White moves first
    assert(game.whiteToMove);
    cout << "PASS: White moves first\n";

    // Test 3: A normal pawn move
    Move e4 = {52, 36};
    assert(game.makeMove(e4));
    assert(game.board[36] == 'P');
    assert(!game.whiteToMove);
    cout << "PASS: Pawn move works\n";

    // Test 4: Black responds
    Move e5 = {12, 28};
    assert(game.makeMove(e5));
    assert(game.board[28] == 'p');
    assert(game.whiteToMove);
    cout << "PASS: Black can respond\n";

    // Test 5: En passant target
    game.reset();
    game.makeMove({52, 36});
    assert(game.enPassantSquare == 44);
    cout << "PASS: En passant target is recorded\n";

    // Test 6: Castling rights
    game.reset();
    assert(game.castleWK);
    assert(game.castleWQ);
    assert(game.castleBK);
    assert(game.castleBQ);
    cout << "PASS: Initial castling rights exist\n";

    // Test 7: Board has both kings
    assert(game.findKing(true) >= 0);
    assert(game.findKing(false) >= 0);
    cout << "PASS: Both kings are present\n";

    // Test 8: Legal moves do not leave own king in check
    for (const Move& move : game.legalMoves()) {
        KaliChessEngine copy = game;
        copy.makeMoveWithoutHistory(move);
        assert(!copy.inCheck(true));
    }
    cout << "PASS: Legal moves protect the moving king\n";

    cout << "\nALL BASIC TESTS PASSED!\n";

    return 0;
}
