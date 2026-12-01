var App = (function () {
    var mobileControls = document.getElementById('mobile-controls');

    function saveGame() {
        Store.saveState(Game.getState());
    }

    function showMobileControls() {
        if (!Game.isOver()) {
            mobileControls.classList.add('visible');
        }
    }

    function hideMobileControls() {
        mobileControls.classList.remove('visible');
    }

    function afterMove() {
        saveGame();
        if (Game.isOver()) {
            Render.showGameOver();
            hideMobileControls();
        }
    }

    function newGame() {
        Game.reset();
        Render.render();
        saveGame();
        Render.hideGameOver();
        showMobileControls();
    }

    function undo() {
        if (Game.canUndo()) {
            Game.undo();
            Render.render();
            saveGame();
        }
    }

    function openLeaderboard() {
        hideMobileControls();
        Leaderboard.open();
    }

    function closeLeaderboard() {
        Leaderboard.close();
        showMobileControls();
    }

    function handleSaveSubmit(e) {
        e.preventDefault();
        var input = document.getElementById('player-name');
        var name = input.value.trim();
        if (!name) {
            return;
        }
        Leaderboard.add(name, Game.getScore());
        Render.showSaveSuccess();
        saveGame();
    }

    function init() {
        var saved = Store.loadState();
        if (saved) {
            Game.loadState(saved);
        } else {
            Game.init();
        }

        Render.init();
        Input.init(afterMove);
        Leaderboard.load();

        document.getElementById('new-game-btn').addEventListener('click', newGame);
        document.getElementById('undo-btn').addEventListener('click', undo);
        document.getElementById('leaderboard-btn').addEventListener('click', openLeaderboard);
        document.getElementById('close-leaderboard-btn').addEventListener('click', closeLeaderboard);
        document.getElementById('restart-btn').addEventListener('click', newGame);
        document.getElementById('save-form').addEventListener('submit', handleSaveSubmit);

        if (Game.isOver()) {
            Render.showGameOver();
            hideMobileControls();
        } else {
            showMobileControls();
        }
    }

    document.addEventListener('DOMContentLoaded', init);

    return {
        init: init,
        newGame: newGame,
        undo: undo
    };
})();
