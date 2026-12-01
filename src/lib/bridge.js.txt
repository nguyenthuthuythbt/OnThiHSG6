
/* ===== Cầu nối Tiếng Anh cùng cô Thủy (protocol v1) ===== */
(function () {
  var q = new URLSearchParams(location.search), PO = q.get('po') || '', PARENT = window.parent;
  var embedded = PARENT && PARENT !== window && /^https?:\/\//.test(PO);
  var AID = '', pending = {};
  function post(m) { if (embedded) PARENT.postMessage(Object.assign({ v: 1 }, m), PO); }
  window.__bridgeSend = function (payload, statusEl) {
    var set = function (t, c) { if (statusEl) { statusEl.textContent = t; statusEl.className = 'status ' + (c || ''); } };
    if (!embedded || !AID) { set('ℹ️ Practice mode: score is not sent to your teacher.', ''); return; }
    var sid = 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8), tries = 0;
    pending[sid] = { set: set };
    set('⏳ Saving your score…');
    (function go() {
      if (!pending[sid]) return;
      if (++tries > 6) { set('⚠️ Could not send yet. Check your internet and stay on this page.', 'bad'); return; }
      post({ type: 'GAME_SUBMIT', attemptId: AID, submitId: sid, payload: { taskId: payload.taskId, level: payload.level, score: payload.score, max: payload.max, seconds: payload.seconds, answers: payload.answers, wrong: payload.wrong } });
      setTimeout(go, 4000 * tries);
    })();
  };
  window.addEventListener('message', function (e) {
    if (!embedded || e.source !== PARENT || e.origin !== PO) return;
    var m = e.data; if (!m || m.v !== 1 || typeof m.type !== 'string') return;
    if (m.type === 'GAME_INIT') { AID = String(m.attemptId || ''); window.__bridgeInit(m.student || {}); }
    if (m.type === 'GAME_ACK' && pending[m.submitId]) {
      var p = pending[m.submitId];
      if (m.ok) { delete pending[m.submitId]; p.set('✅ Score saved for your teacher' + (m.late ? ' (late)' : ''), 'ok'); }
      else if (m.retry) { p.set('⏳ Waiting for connection… will retry automatically', ''); }
      else { delete pending[m.submitId]; p.set('⚠️ ' + (m.message || 'Not accepted'), 'bad'); }
    }
  });
  window.__bridgeEmbedded = embedded; window.__bridgePostReady = function () { post({ type: 'GAME_READY', game: 'listening-quest' }); };
})();
