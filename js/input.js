var Input = (function () {
    var afterMove = function () {};

    function isModalOpen() {
        var gameOver = document.getElementById('game-over-overlay');
        var leaderboard = document.getElementById('leaderboard-overlay');
        return !gameOver.hidden || !leaderboard.hidden;
    }

    function handleMove(direction) {
        if (isModalOpen() || Game.isOver()) {
            return;
        }
        if (Game.move(direction)) {
            Render.renderMove(direction);
            afterMove();
        }
    }

    function handleKeyDown(e) {
        if (e.target.tagName === 'INPUT') {
            return;
        }
        var map = {
            'ArrowUp': 'up',
            'ArrowDown': 'down',
            'ArrowLeft': 'left',
            'ArrowRight': 'right'
        };
        var dir = map[e.key];
        if (dir) {
            e.preventDefault();
            handleMove(dir);
        }
    }

    var touchStartX = 0;
    var touchStartY = 0;

    function handleTouchStart(e) {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
    }

    function handleTouchEnd(e) {
        var dx = e.changedTouches[0].clientX - touchStartX;
        var dy = e.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dx) < 20 && Math.abs(dy) < 20) {
            return;
        }
        if (Math.abs(dx) > Math.abs(dy)) {
            handleMove(dx > 0 ? 'right' : 'left');
        } else {
            handleMove(dy > 0 ? 'down' : 'up');
        }
    }

    function init(callback) {
        if (callback) {
            afterMove = callback;
        }
        document.addEventListener('keydown', handleKeyDown);
        var board = document.getElementById('game-board');
        board.addEventListener('touchstart', handleTouchStart, { passive: true });
        board.addEventListener('touchend', handleTouchEnd, { passive: true });
        var buttons = document.querySelectorAll('.move-btn');
        for (var i = 0; i < buttons.length; i++) {
            (function (btn) {
                btn.addEventListener('click', function () {
                    handleMove(btn.getAttribute('data-direction'));
                });
            })(buttons[i]);
        }
    }

    return {
        init: init,
        handleMove: handleMove
    };
})();
