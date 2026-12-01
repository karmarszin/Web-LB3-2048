var Leaderboard = (function () {
    var overlayEl = document.getElementById('leaderboard-overlay');
    var bodyEl = document.getElementById('leaderboard-body');

    var list = [];

    function load() {
        list = Store.loadLeaderboard();
    }

    function save() {
        Store.saveLeaderboard(list);
    }

    function add(name, score) {
        list.push({
            name: name,
            score: score,
            date: new Date().toLocaleString('ru-RU')
        });
        list.sort(function (a, b) {
            return b.score - a.score;
        });
        list = list.slice(0, 10);
        save();
    }

    function renderTable() {
        bodyEl.innerHTML = '';
        for (var i = 0; i < list.length; i++) {
            var rec = list[i];
            var tr = document.createElement('tr');
            var tdName = document.createElement('td');
            tdName.textContent = rec.name;
            var tdScore = document.createElement('td');
            tdScore.textContent = rec.score;
            var tdDate = document.createElement('td');
            tdDate.textContent = rec.date;
            tr.appendChild(tdName);
            tr.appendChild(tdScore);
            tr.appendChild(tdDate);
            bodyEl.appendChild(tr);
        }
    }

    function open() {
        load();
        renderTable();
        overlayEl.hidden = false;
    }

    function close() {
        overlayEl.hidden = true;
    }

    return {
        load: load,
        add: add,
        renderTable: renderTable,
        open: open,
        close: close,
        getList: function () {
            return list;
        }
    };
})();
