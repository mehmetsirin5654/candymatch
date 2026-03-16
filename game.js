(function () {
  var DESIGN_W = 1080;
  var DESIGN_H = 1920;

  var ROWS = 10;
  var COLS = 8;

  var GAME_SECONDS = 60;

  var TILE_SRCS = [
    "assets/tiles/1.png",
    "assets/tiles/2.png",
    "assets/tiles/3.png",
       "assets/tiles/4.png",
    "assets/tiles/5.png",
    "assets/tiles/6.png",
       "assets/tiles/7.png"
  ];

  var viewport = document.getElementById("viewport");
  var boardEl = document.getElementById("board");
  var timeEl = document.getElementById("timeValue");
  var scoreEl = document.getElementById("scoreValue");

  var overlayEl = document.getElementById("overlay");
  var finalScoreEl = document.getElementById("finalScore");
  var btnRestart = document.getElementById("btnRestart");

  var board = [];
  var tileEls = [];

  var score = 0;
  var timeLeft = GAME_SECONDS;
  var tickTimer = null;

  var inputLocked = false;

  var tileSize = 98;
  var tileGap = 10;

  var drag = { active:false, startX:0, startY:0, r:0, c:0, moved:false };
  var SWIPE_THRESHOLD = 22;

  function fitViewport() {
    var vw = window.innerWidth || document.documentElement.clientWidth;
    var vh = window.innerHeight || document.documentElement.clientHeight;
    var scale = Math.min(vw / DESIGN_W, vh / DESIGN_H);

    var t = "translate(-50%, -50%) scale(" + scale + ")";
    viewport.style.webkitTransform = t;
    viewport.style.transform = t;
  }

  window.addEventListener("resize", function () {
    fitViewport();
  }, false);

  function init() {
    score = 0;
    timeLeft = GAME_SECONDS;
    inputLocked = false;

    overlayEl.className = "overlay hidden";
    updateHUD();

    buildEmptyBoard();
    fillBoardNoInitialMatches();
    buildDOM();
    applyLayout();
    renderAll();

    startTimer();
  }

  function updateHUD() {
    timeEl.innerHTML = String(timeLeft);
    scoreEl.innerHTML = String(score);
  }

  function startTimer() {
    if (tickTimer) clearInterval(tickTimer);
    tickTimer = setInterval(function () {
      timeLeft -= 1;
      if (timeLeft < 0) timeLeft = 0;
      updateHUD();
      if (timeLeft === 0) endGame();
    }, 1000);
  }

  function endGame() {
    inputLocked = true;
    if (tickTimer) clearInterval(tickTimer);
    finalScoreEl.innerHTML = String(score);
    overlayEl.className = "overlay";
    btnRestart.focus();
  }

  function buildEmptyBoard() {
    board = [];
    for (var r = 0; r < ROWS; r++) {
      var row = [];
      for (var c = 0; c < COLS; c++) row.push(0);
      board.push(row);
    }
  }

  function randType() {
    return Math.floor(Math.random() * TILE_SRCS.length);
  }

  function createsMatchAt(r, c, t) {
    if (c >= 2 && board[r][c - 1] === t && board[r][c - 2] === t) return true;
    if (r >= 2 && board[r - 1][c] === t && board[r - 2][c] === t) return true;
    return false;
  }

  function fillBoardNoInitialMatches() {
    for (var r = 0; r < ROWS; r++) {
      for (var c = 0; c < COLS; c++) {
        var t = randType();
        var safety = 0;
        while (createsMatchAt(r, c, t) && safety < 50) {
          t = randType();
          safety++;
        }
        board[r][c] = t;
      }
    }
  }

  function buildDOM() {
    boardEl.innerHTML = "";
    tileEls = [];

    for (var r = 0; r < ROWS; r++) {
      for (var c = 0; c < COLS; c++) {
        var d = document.createElement("div");
        d.className = "tile";
        d.setAttribute("data-r", String(r));
        d.setAttribute("data-c", String(c));

        var img = document.createElement("img");
        img.alt = "";
        d.appendChild(img);

        boardEl.appendChild(d);
        tileEls.push(d);
      }
    }

    boardEl.addEventListener("touchstart", onTouchStart, false);
    boardEl.addEventListener("touchmove", onTouchMove, false);
    boardEl.addEventListener("touchend", onTouchEnd, false);

    boardEl.addEventListener("mousedown", onMouseDown, false);
    document.addEventListener("mousemove", onMouseMove, false);
    document.addEventListener("mouseup", onMouseUp, false);

    btnRestart.onclick = function () {     window.location.href = 'index.html'; };
  }

  function idx(r, c) { return r * COLS + c; }

  function renderAll() {
    for (var r = 0; r < ROWS; r++) {
      for (var c = 0; c < COLS; c++) {
        renderTile(r, c);
      }
    }
  }

  function renderTile(r, c) {
    var el = tileEls[idx(r, c)];
    if (!el) return;

    var img = el.getElementsByTagName("img")[0];
    var t = board[r][c];

    el.className = "tile";
    el.style.zIndex = "0";

    if (t === null || t === undefined) {
      img.src = "";
      img.style.opacity = "0";
    } else {
      img.src = TILE_SRCS[t];
      img.style.opacity = "1";
    }
  }

  function applyLayout() {
    if (!tileEls || tileEls.length < ROWS * COLS) return;

    var BOARD_AREA_W = 900;
    var BOARD_AREA_H = 1120;

    var GAP = 10;
    var byW = Math.floor((BOARD_AREA_W - (COLS - 1) * GAP) / COLS);
    var byH = Math.floor((BOARD_AREA_H - (ROWS - 1) * GAP) / ROWS);

    tileSize = Math.min(byW, byH);
    if (tileSize < 86) tileSize = 86;   // daha büyük taban
    if (tileSize > 118) tileSize = 118; // tavan
    tileGap = GAP;

    var boardW = COLS * tileSize + (COLS - 1) * tileGap;
    var boardH = ROWS * tileSize + (ROWS - 1) * tileGap;

    boardEl.style.width = boardW + "px";
    boardEl.style.height = boardH + "px";

    for (var i = 0; i < tileEls.length; i++) {
      var t = tileEls[i];
      t.style.width = tileSize + "px";
      t.style.height = tileSize + "px";
      t.style.marginRight = tileGap + "px";
      t.style.marginBottom = tileGap + "px";
    }

    for (var rr = 0; rr < ROWS; rr++) {
      for (var cc = 0; cc < COLS; cc++) {
        var e = tileEls[idx(rr, cc)];
        if (!e) continue;
        if (cc === COLS - 1) e.style.marginRight = "0px";
        if (rr === ROWS - 1) e.style.marginBottom = "0px";
      }
    }
  }

  function setActiveTile(r, c, on) {
    var el = tileEls[idx(r, c)];
    if (!el) return;

    if (on) {
      el.className = "tile active";
      el.style.zIndex = "10";
    } else {
      el.className = "tile";
      el.style.zIndex = "0";
    }
  }

  function invalidFeedback(r1, c1, r2, c2) {
    var a = tileEls[idx(r1, c1)];
    var b = tileEls[idx(r2, c2)];
    if (a) a.className = "tile invalid";
    if (b) b.className = "tile invalid";

    setTimeout(function () {
      if (a) a.className = "tile";
      if (b) b.className = "tile";
    }, 240);
  }

  function getTileFromTarget(target) {
    while (target && target !== boardEl) {
      if (target.className && target.className.indexOf("tile") !== -1) return target;
      target = target.parentNode;
    }
    return null;
  }

  function getTouchXY(e) {
    var t = (e.touches && e.touches[0]) ? e.touches[0] : (e.changedTouches ? e.changedTouches[0] : null);
    if (!t) return null;
    return { x: t.clientX, y: t.clientY };
  }

  function trySwipe(fromR, fromC, dir) {
    if (inputLocked) return;

    var toR = fromR;
    var toC = fromC;
    if (dir === "L") toC--;
    if (dir === "R") toC++;
    if (dir === "U") toR--;
    if (dir === "D") toR++;

    if (toR < 0 || toR >= ROWS || toC < 0 || toC >= COLS) return;

    inputLocked = true;

    swap(fromR, fromC, toR, toC);
    renderTile(fromR, fromC);
    renderTile(toR, toC);

    var matches = findAllMatches();
    if (matches.length === 0) {
      // geri al + feedback
      swap(fromR, fromC, toR, toC);
      renderTile(fromR, fromC);
      renderTile(toR, toC);

      invalidFeedback(fromR, fromC, toR, toC);

      inputLocked = false;
      return;
    }

    resolveMatchesCascade(function () {
      inputLocked = false;
      updateHUD();
    });
  }

  function onTouchStart(e) {
    if (inputLocked) return;

    var tile = getTileFromTarget(e.target);
    if (!tile) return;

    var xy = getTouchXY(e);
    if (!xy) return;

    drag.active = true;
    drag.startX = xy.x;
    drag.startY = xy.y;
    drag.r = parseInt(tile.getAttribute("data-r"), 10);
    drag.c = parseInt(tile.getAttribute("data-c"), 10);
    drag.moved = false;

    setActiveTile(drag.r, drag.c, true);

    if (e.preventDefault) e.preventDefault();
  }

  function onTouchMove(e) {
    if (!drag.active || inputLocked) return;

    var xy = getTouchXY(e);
    if (!xy) return;

    var dx = xy.x - drag.startX;
    var dy = xy.y - drag.startY;

    if (drag.moved) {
      if (e.preventDefault) e.preventDefault();
      return;
    }

    var adx = Math.abs(dx);
    var ady = Math.abs(dy);

    if (adx < SWIPE_THRESHOLD && ady < SWIPE_THRESHOLD) {
      if (e.preventDefault) e.preventDefault();
      return;
    }

    drag.moved = true;

    var dir;
    if (adx > ady) dir = (dx > 0) ? "R" : "L";
    else dir = (dy > 0) ? "D" : "U";

    setActiveTile(drag.r, drag.c, false);
    trySwipe(drag.r, drag.c, dir);

    if (e.preventDefault) e.preventDefault();
  }

  function onTouchEnd(e) {
    if (!drag.active) return;
    setActiveTile(drag.r, drag.c, false);
    drag.active = false;
  }

  function onMouseDown(e) {
    if (inputLocked) return;

    var tile = getTileFromTarget(e.target);
    if (!tile) return;

    drag.active = true;
    drag.startX = e.clientX;
    drag.startY = e.clientY;
    drag.r = parseInt(tile.getAttribute("data-r"), 10);
    drag.c = parseInt(tile.getAttribute("data-c"), 10);
    drag.moved = false;

    setActiveTile(drag.r, drag.c, true);
    if (e.preventDefault) e.preventDefault();
  }

  function onMouseMove(e) {
    if (!drag.active || inputLocked) return;

    var dx = e.clientX - drag.startX;
    var dy = e.clientY - drag.startY;

    if (drag.moved) return;

    var adx = Math.abs(dx);
    var ady = Math.abs(dy);

    if (adx < SWIPE_THRESHOLD && ady < SWIPE_THRESHOLD) return;

    drag.moved = true;

    var dir;
    if (adx > ady) dir = (dx > 0) ? "R" : "L";
    else dir = (dy > 0) ? "D" : "U";

    setActiveTile(drag.r, drag.c, false);
    trySwipe(drag.r, drag.c, dir);
  }

  function onMouseUp(e) {
    if (!drag.active) return;
    setActiveTile(drag.r, drag.c, false);
    drag.active = false;
  }

  function swap(r1, c1, r2, c2) {
    var tmp = board[r1][c1];
    board[r1][c1] = board[r2][c2];
    board[r2][c2] = tmp;
  }

  function findAllMatches() {
    var toRemove = {};
    var matches = [];

    for (var r = 0; r < ROWS; r++) {
      var runType = board[r][0];
      var runStart = 0;
      var runLen = 1;

      for (var c = 1; c < COLS; c++) {
        var t = board[r][c];
        if (t !== null && t === runType) runLen++;
        else {
          if (runType !== null && runLen >= 3) {
            for (var k = 0; k < runLen; k++) mark(toRemove, r, runStart + k);
          }
          runType = t; runStart = c; runLen = 1;
        }
      }

      if (runType !== null && runLen >= 3) {
        for (var kk = 0; kk < runLen; kk++) mark(toRemove, r, runStart + kk);
      }
    }

    for (var cc = 0; cc < COLS; cc++) {
      var runTypeC = board[0][cc];
      var runStartR = 0;
      var runLenC = 1;

      for (var rr = 1; rr < ROWS; rr++) {
        var tt = board[rr][cc];
        if (tt !== null && tt === runTypeC) runLenC++;
        else {
          if (runTypeC !== null && runLenC >= 3) {
            for (var m = 0; m < runLenC; m++) mark(toRemove, runStartR + m, cc);
          }
          runTypeC = tt; runStartR = rr; runLenC = 1;
        }
      }

      if (runTypeC !== null && runLenC >= 3) {
        for (var mm = 0; mm < runLenC; mm++) mark(toRemove, runStartR + mm, cc);
      }
    }

    for (var key in toRemove) {
      if (toRemove.hasOwnProperty(key)) {
        var parts = key.split("_");
        matches.push({ r: parseInt(parts[0], 10), c: parseInt(parts[1], 10) });
      }
    }

    return matches;
  }

  function mark(map, r, c) { map[r + "_" + c] = true; }

  function resolveMatchesCascade(done) {
    var matches = findAllMatches();
    if (matches.length === 0) { done(); return; }

    for (var i = 0; i < matches.length; i++) {
      var p = matches[i];
      var el = tileEls[idx(p.r, p.c)];
      if (el) el.className = "tile pop";
    }

    setTimeout(function () {
      for (var j = 0; j < matches.length; j++) {
        var q = matches[j];
        board[q.r][q.c] = null;
      }

      score += matches.length * 10;
      updateHUD();

      collapseColumns();
      renderAll();

      setTimeout(function () {
        resolveMatchesCascade(done);
      }, 40);

    }, 130);
  }

  function collapseColumns() {
    for (var c = 0; c < COLS; c++) {
      var writeRow = ROWS - 1;

      for (var r = ROWS - 1; r >= 0; r--) {
        if (board[r][c] !== null) {
          board[writeRow][c] = board[r][c];
          if (writeRow !== r) board[r][c] = null;
          writeRow--;
        }
      }

      for (var rr = writeRow; rr >= 0; rr--) {
        board[rr][c] = randType();
      }
    }
  }

  fitViewport();
  init();

})();
