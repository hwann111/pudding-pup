// 포키 연결: 광고 중 입력·소리 막기, 이벤트 중복 방지, 시크릿 모드에서도 되는 저장. SDK 가 없거나 막혀도 게임은 된다.
(() => {
  let sdk = null, playing = false, touched = false, mem = null;
  const call = (n, ...a) => { try { return sdk?.[n]?.(...a); } catch {} };
  const W = window.WEB = {
    busy: false,
    ready: new Promise(done => { const t = setTimeout(done, 4000), end = () => { clearTimeout(t); done(); }; try { if (!window.PokiSDK) return end(); sdk = PokiSDK; sdk.init().then(end, end); } catch { sdk = null; end(); } }),
    loaded() { call('gameLoadingFinished'); },
    play(on) { on = on && touched && !W.busy; if (on === playing) return; playing = on; call(on ? 'gameplayStart' : 'gameplayStop'); },
    async brk(kind) {
      if (W.busy) return false; W.play(false); if (!sdk) return false; W.busy = true; let ok = false;
      try { Snd.mute(true); ok = await sdk[kind](); } catch {} finally { W.busy = false; Snd.mute(document.hidden); } return ok === true;
    }
  };
  window.host = {
    load() { try { return JSON.parse(localStorage.puddingpup); } catch { return mem; } },
    save(d) { mem = d; try { localStorage.puddingpup = JSON.stringify(d); } catch {} }
  };
  for (const n of ['pointerdown', 'pointerup', 'pointermove', 'click', 'keydown']) addEventListener(n, e => { if (W.busy) { e.stopImmediatePropagation(); e.preventDefault(); } else if (n === 'pointerdown' || n === 'keydown') touched = true; }, true);
  addEventListener('wheel', e => { if (!e.target.closest?.('#over')) e.preventDefault(); }, { passive: false });
  document.addEventListener('visibilitychange', () => Snd.mute(document.hidden || W.busy));
})();
