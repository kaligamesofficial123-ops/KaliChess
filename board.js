
const Board = {
    flipped: false,

    flip() {
        this.flipped = !this.flipped;
        Game.draw();
    },

    render() {}
};

window.Board = Board;
