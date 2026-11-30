var Game = (function () {
    var SIZE = 4;
    var board;
    var score;
    var bestScore = 0;
    var history;
    var over;

    function createEmptyBoard() {
        var b = [];
        for (var r = 0; r < SIZE; r++) {
            b.push([0, 0, 0, 0]);
        }
        return b;
    }

    function copyBoard(b) {
        return b.map(function (row) {
            return row.slice();
        });
    }

    function getEmptyCells() {
        var cells = [];
        for (var r = 0; r < SIZE; r++) {
            for (var c = 0; c < SIZE; c++) {
                if (board[r][c] === 0) {
                    cells.push({ r: r, c: c });
                }
            }
        }
        return cells;
    }

    function addRandomTile() {
        var empty = getEmptyCells();
        if (empty.length === 0) {
            return false;
        }
        var cell = empty[Math.floor(Math.random() * empty.length)];
        board[cell.r][cell.c] = Math.random() < 0.9 ? 2 : 4;
        return true;
    }

    function addRandomTiles() {
        var count = Math.random() < 0.8 ? 1 : 2;
        for (var i = 0; i < count; i++) {
            addRandomTile();
        }
    }

    function slideAndMerge(row) {
        var line = row.filter(function (v) {
            return v !== 0;
        });
        var gained = 0;
        var merged = line;
        var changed = true;
        while (changed) {
            var result = [];
            changed = false;
            var i = 0;
            while (i < merged.length) {
                if (i + 1 < merged.length && merged[i] === merged[i + 1]) {
                    var val = merged[i] * 2;
                    result.push(val);
                    gained += val;
                    i += 2;
                    changed = true;
                } else {
                    result.push(merged[i]);
                    i += 1;
                }
            }
            merged = result;
        }
        while (merged.length < SIZE) {
            merged.push(0);
        }
        return { row: merged, gained: gained };
    }

    function transpose(b) {
        var result = createEmptyBoard();
        for (var r = 0; r < SIZE; r++) {
            for (var c = 0; c < SIZE; c++) {
                result[c][r] = b[r][c];
            }
        }
        return result;
    }

    function boardsEqual(a, b) {
        for (var r = 0; r < SIZE; r++) {
            for (var c = 0; c < SIZE; c++) {
                if (a[r][c] !== b[r][c]) {
                    return false;
                }
            }
        }
        return true;
    }

    function canMove() {
        for (var r = 0; r < SIZE; r++) {
            for (var c = 0; c < SIZE; c++) {
                if (board[r][c] === 0) {
                    return true;
                }
                if (c + 1 < SIZE && board[r][c] === board[r][c + 1]) {
                    return true;
                }
                if (r + 1 < SIZE && board[r][c] === board[r + 1][c]) {
                    return true;
                }
            }
        }
        return false;
    }

    function updateBest() {
        if (score > bestScore) {
            bestScore = score;
        }
    }

    function init() {
        board = createEmptyBoard();
        score = 0;
        history = [];
        over = false;
        addRandomTile();
        addRandomTile();
        return getState();
    }

    function move(direction) {
        if (over) {
            return false;
        }
        var before = copyBoard(board);
        var oldScore = score;
        var gained = 0;

        if (direction === 'left') {
            for (var r = 0; r < SIZE; r++) {
                var res = slideAndMerge(board[r]);
                board[r] = res.row;
                gained += res.gained;
            }
        } else if (direction === 'right') {
            for (var r = 0; r < SIZE; r++) {
                var res = slideAndMerge(board[r].slice().reverse());
                board[r] = res.row.reverse();
                gained += res.gained;
            }
        } else if (direction === 'up') {
            var t = transpose(board);
            for (var r = 0; r < SIZE; r++) {
                var res = slideAndMerge(t[r]);
                t[r] = res.row;
                gained += res.gained;
            }
            board = transpose(t);
        } else if (direction === 'down') {
            var t = transpose(board);
            for (var r = 0; r < SIZE; r++) {
                var res = slideAndMerge(t[r].slice().reverse());
                t[r] = res.row.reverse();
                gained += res.gained;
            }
            board = transpose(t);
        }

        score += gained;
        updateBest();

        var changed = !boardsEqual(before, board);
        if (changed) {
            history.push({ board: before, score: oldScore });
            addRandomTiles();
            if (!canMove()) {
                over = true;
            }
        }
        return changed;
    }

    function undo() {
        if (over || history.length === 0) {
            return false;
        }
        var prev = history.pop();
        board = prev.board;
        score = prev.score;
        return true;
    }

    function getState() {
        return {
            board: copyBoard(board),
            score: score,
            bestScore: bestScore,
            over: over,
            history: history.map(function (h) {
                return { board: copyBoard(h.board), score: h.score };
            })
        };
    }

    function loadState(state) {
        if (!state || !state.board) {
            return;
        }
        board = copyBoard(state.board);
        score = state.score || 0;
        bestScore = state.bestScore || 0;
        over = !!state.over;
        history = (state.history || []).map(function (h) {
            return { board: copyBoard(h.board), score: h.score };
        });
    }

    return {
        init: init,
        reset: init,
        move: move,
        undo: undo,
        canMove: canMove,
        isOver: function () {
            return over;
        },
        canUndo: function () {
            return !over && history.length > 0;
        },
        getBoard: function () {
            return copyBoard(board);
        },
        getScore: function () {
            return score;
        },
        getBestScore: function () {
            return bestScore;
        },
        setBestScore: function (v) {
            bestScore = v;
        },
        getState: getState,
        loadState: loadState
    };
})();
