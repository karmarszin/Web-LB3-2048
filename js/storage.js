var Store = (function () {
    var STATE_KEY = 'lb3_2048_state';
    var LEADERBOARD_KEY = 'lb3_2048_leaderboard';

    function saveState(state) {
        try {
            localStorage.setItem(STATE_KEY, JSON.stringify(state));
        } catch (e) {}
    }

    function loadState() {
        var raw = localStorage.getItem(STATE_KEY);
        if (!raw) {
            return null;
        }
        try {
            return JSON.parse(raw);
        } catch (e) {
            return null;
        }
    }

    function clearState() {
        localStorage.removeItem(STATE_KEY);
    }

    function saveLeaderboard(list) {
        try {
            localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(list));
        } catch (e) {}
    }

    function loadLeaderboard() {
        var raw = localStorage.getItem(LEADERBOARD_KEY);
        if (!raw) {
            return [];
        }
        try {
            var parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : [];
        } catch (e) {
            return [];
        }
    }

    return {
        saveState: saveState,
        loadState: loadState,
        clearState: clearState,
        saveLeaderboard: saveLeaderboard,
        loadLeaderboard: loadLeaderboard
    };
})();
