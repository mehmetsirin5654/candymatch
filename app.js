(function () {
  var btn = document.getElementById('btnStart');

  function goToGame() {
    window.location.href = 'game.html';
  }

  function onKeyDown(e) {
    var key = e.keyCode || e.which;

    if (key === 13) goToGame();
  }

  window.addEventListener('load', function () {
    btn.focus();
  });

  btn.addEventListener('click', goToGame);
  document.addEventListener('keydown', onKeyDown);
})();
