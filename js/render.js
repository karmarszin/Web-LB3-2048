var Render = (function () {
    var boardEl = document.getElementById('game-board');
    var scoreEl = document.getElementById('score');
    var bestEl = document.getElementById('best-score');
    var overlayEl = document.getElementById('game-over-overlay');
    var messageEl = document.getElementById('game-over-message');
    var saveFormEl = document.getElementById('save-form');

    var tiles = [];
    var nextId = 1;
    var cellSize = 0;
    var gap = 0;
    var padding = 0;

    function buildGrid() {
        boardEl.innerHTML = '';
        for (var i = 0; i < 16; i++) {
            var cell = document.createElement('div');
            cell.className = 'cell';
            boardEl.appendChild(cell);
        }
        var cells = boardEl.querySelectorAll('.cell');
        padding = cells[0].offsetLeft;
        cellSize = cells[0].offsetWidth;
        gap = cells[1].offsetLeft - cells[0].offsetLeft - cellSize;
    }

    function tileClass(value) {
        return 'tile tile-' + (value <= 2048 ? value : 'super');
    }

    function createTileElement(value) {
        var el = document.createElement('div');
        el.className = tileClass(value);
        el.textContent = value;
        el.addEventListener('animationend', function () {
            el.classList.remove('tile-new', 'tile-merged');
        });
        return el;
    }

    function positionTile(el, r, c) {
        el.style.top = (padding + r * (cellSize + gap)) + 'px';
        el.style.left = (padding + c * (cellSize + gap)) + 'px';
    }

    function clearTiles() {
        tiles.forEach(function (t) {
            if (t.el.parentNode) {
                t.el.parentNode.removeChild(t.el);
            }
        });
        tiles = [];
    }

    function render() {
        clearTiles();
        var board = Game.getBoard();
        for (var r = 0; r < 4; r++) {
            for (var c = 0; c < 4; c++) {
                if (board[r][c] !== 0) {
                    var el = createTileElement(board[r][c]);
                    positionTile(el, r, c);
                    boardEl.appendChild(el);
                    tiles.push({ id: nextId++, value: board[r][c], r: r, c: c, el: el });
                }
            }
        }
        updateScore();
    }

    function collapse(items) {
        var groups = items.map(function (it) {
            return { value: it.value, ids: [it.id] };
        });
        var changed = true;
        while (changed) {
            changed = false;
            var next = [];
            var i = 0;
            while (i < groups.length) {
                if (i + 1 < groups.length && groups[i].value === groups[i + 1].value) {
                    next.push({
                        value: groups[i].value * 2,
                        ids: groups[i].ids.concat(groups[i + 1].ids)
                    });
                    i += 2;
                    changed = true;
                } else {
                    next.push(groups[i]);
                    i += 1;
                }
            }
            groups = next;
        }
        return groups;
    }

    function getLines(direction) {
        var lines = [];
        var r, c;
        if (direction === 'left' || direction === 'right') {
            for (r = 0; r < 4; r++) {
                var rowCells = [];
                for (c = 0; c < 4; c++) {
                    rowCells.push({ r: r, c: c });
                }
                if (direction === 'right') {
                    rowCells.reverse();
                }
                lines.push(rowCells);
            }
        } else {
            for (c = 0; c < 4; c++) {
                var colCells = [];
                for (r = 0; r < 4; r++) {
                    colCells.push({ r: r, c: c });
                }
                if (direction === 'down') {
                    colCells.reverse();
                }
                lines.push(colCells);
            }
        }
        return lines;
    }

    function renderMove(direction) {
        var newBoard = Game.getBoard();
        var byPos = {};
        tiles.forEach(function (t) {
            byPos[t.r + ',' + t.c] = t;
        });

        var targetGroups = {};
        getLines(direction).forEach(function (cells) {
            var items = [];
            cells.forEach(function (cell) {
                var t = byPos[cell.r + ',' + cell.c];
                if (t) {
                    items.push({ value: t.value, id: t.id });
                }
            });
            var groups = collapse(items);
            groups.forEach(function (g, idx) {
                var target = cells[idx];
                targetGroups[target.r + ',' + target.c] = g;
            });
        });

        var oldById = {};
        tiles.forEach(function (t) {
            oldById[t.id] = t;
        });

        var newTiles = [];
        var consumed = {};

        for (var key in targetGroups) {
            var g = targetGroups[key];
            var parts = key.split(',');
            var tr = parseInt(parts[0], 10);
            var tc = parseInt(parts[1], 10);
            var survivor = oldById[g.ids[g.ids.length - 1]];
            survivor.value = g.value;
            survivor.r = tr;
            survivor.c = tc;
            survivor.el.className = tileClass(g.value);
            survivor.el.textContent = g.value;
            positionTile(survivor.el, tr, tc);
            if (g.ids.length > 1) {
                survivor.el.classList.add('tile-merged');
            }
            newTiles.push(survivor);
            for (var k = 0; k < g.ids.length - 1; k++) {
                consumed[g.ids[k]] = true;
            }
        }

        tiles.forEach(function (t) {
            if (consumed[t.id] && t.el.parentNode) {
                t.el.parentNode.removeChild(t.el);
            }
        });

        for (var r = 0; r < 4; r++) {
            for (var c = 0; c < 4; c++) {
                if (newBoard[r][c] !== 0 && !targetGroups[r + ',' + c]) {
                    var el = createTileElement(newBoard[r][c]);
                    positionTile(el, r, c);
                    el.classList.add('tile-new');
                    boardEl.appendChild(el);
                    newTiles.push({ id: nextId++, value: newBoard[r][c], r: r, c: c, el: el });
                }
            }
        }

        tiles = newTiles;
        updateScore();
    }

    function updateScore() {
        scoreEl.textContent = Game.getScore();
        bestEl.textContent = Game.getBestScore();
    }

    function showGameOver() {
        messageEl.textContent = 'Игра окончена!';
        saveFormEl.style.display = 'flex';
        overlayEl.hidden = false;
    }

    function hideGameOver() {
        overlayEl.hidden = true;
    }

    function showSaveSuccess() {
        messageEl.textContent = 'Ваш рекорд сохранен!';
        saveFormEl.style.display = 'none';
    }

    return {
        init: function () {
            buildGrid();
            render();
        },
        render: render,
        renderMove: renderMove,
        updateScore: updateScore,
        showGameOver: showGameOver,
        hideGameOver: hideGameOver,
        showSaveSuccess: showSaveSuccess
    };
})();
