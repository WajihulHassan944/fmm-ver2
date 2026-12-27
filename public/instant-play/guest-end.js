/* PRIVATE PREVIEW ONLY: the Guest label and Start over, in place of the account buttons. */
{
  const top = route; route = () => { top(); $('#switch').innerHTML = '<span class="who">Guest</span><button type="button" class="out" data-do="gagain">Start over</button>'; const nav = $('.top nav'); if (nav && !nav.querySelector('[href="#videocheck"]')) nav.insertAdjacentHTML('beforeend', '<a href="#videocheck">Video check</a>'); };
  ACT.gagain = () => { dlg.innerHTML = '<div class="dl"><h2>Start over?</h2><p>This clears the guest scores and history on this device and returns to the homepage.</p><div class="row"><button class="btn" data-do="gagainyes">Yes, start over</button><button class="btn line" data-do="close">Keep playing</button></div></div>'; dlg.showModal(); };
  ACT.gagainyes = () => { GUEST.reset(); location.href = '/'; };
  /* Video check: every playable fight and its real video, tested on this computer. */
  const VC = { L: null, res: {}, stop: 0 }, WHY = { r1EEajnM6JM: 1, Er6nE4yjOwA: 1, NGK4rAfO574: 1, 'M-Inq5r61ZY': 1 };
  const word = f => { const v = vidOf(f), r = VC.res[f.id]; return !v.id ? (WHY[ytId(f.vurl)] ? ['Switched off: posted by a fan channel, not the promoter', 'n'] : ['Video was removed or made private', 'n']) : r === 'plays' ? ['Plays', 'y'] : r === 'now' ? ['Testing', ''] : r ? [r, 'n'] : ['Not tested yet', '']; };
  const row = f => { const [w, k] = word(f); return `<li data-f="${f.id}" style="display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 14px;align-items:center;padding:12px 0;border-top:1px solid #ffffff26"><div><b style="font-size:20px">${esc(f.a)} vs ${esc(f.b)}</b><br><span style="color:${k === 'y' ? '#6be58a' : k === 'n' ? '#ffb347' : '#cfc7c4'}">${w}</span></div>${vidOf(f).id ? `<button class="btn sm" data-do="vcopen" data-id="${f.id}">Watch</button>` : ''}</li>`; };
  const draw = () => { const n = VC.L.filter(f => vidOf(f).id), ok = n.filter(f => VC.res[f.id] === 'plays').length, bad = n.filter(f => VC.res[f.id] && !['plays', 'now'].includes(VC.res[f.id])).length; $('#vcs').textContent = `${VC.L.length} playable fights. ${n.length} have a real video connected. Tested on this computer: ${ok} play, ${bad} do not.`; $('#vcl').innerHTML = VC.L.slice().sort((a, b) => !!vidOf(b).id - !!vidOf(a).id).map(row).join(''); };
  VIEWS.videocheck = async () => {
    VC.stop++; app.innerHTML = '<section class="band"><div class="in"><h2>Video check</h2><p id="vcs" style="margin:10px 0 16px">Reading the Shadow Fight Registry.</p><div class="row" style="margin-bottom:16px"><button class="btn gold" data-do="vcrun">Test every real video</button></div><div id="vcv" hidden><p id="vcn" style="margin-bottom:8px;font-size:20px"></p><div class="vid"></div></div><ul id="vcl" style="list-style:none;padding:0;margin:20px 0 0"></ul></div></section>';
    try { VC.L = await GUEST.fights(); } catch (e) { $('#vcs').textContent = 'The registry could not be read. Please refresh the page.'; return; } if ($('#vcl')) draw();
  };
  ACT.vcopen = async d => { VC.stop++; GUEST.demo(d.id); keep(VID.key, 'video'); await refresh(); S.active.phase = 'watch'; save(); go('challenge'); };
  /* plays each video for a few seconds with the sound off, in the same YouTube player */
  ACT.vcrun = async () => {
    const me = ++VC.stop, L = VC.L.filter(f => vidOf(f).id); VC.res = {}; $('#vcv').hidden = false; $('#vcv').scrollIntoView({ block: 'center' });
    for (const [i, f] of L.entries()) {
      if (VC.stop !== me || !$('#vcv')) return; VC.res[f.id] = 'now'; draw(); $('#vcn').textContent = `${i + 1} of ${L.length}: ${f.a} vs ${f.b}`; const v = vidOf(f), box = $('#vcv .vid');
      VC.res[f.id] = await new Promise(done => {
        const fr = document.createElement('iframe'); let ok = 0; fr.allow = 'autoplay; encrypted-media'; fr.referrerPolicy = 'strict-origin-when-cross-origin'; fr.src = `${YT}/embed/${v.id}?autoplay=1&mute=1&start=${v.at}&playsinline=1&rel=0&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`; box.replaceChildren(fr);
        const post = o => { try { fr.contentWindow.postMessage(JSON.stringify({ ...o, id: 1, channel: 'widget' }), YT); } catch (e) { /* not ready */ } }, poll = setInterval(() => { if (!heard) post({ event: 'listening' }); if (VC.stop !== me || !fr.isConnected) end(''); }, 250), late = setTimeout(() => end('Did not start within 20 seconds'), 20000); let heard = 0;
        const end = r => { clearInterval(poll); clearTimeout(late); clearTimeout(ok); removeEventListener('message', hear); fr.remove(); done(r); };
        const hear = m => { if (m.source !== fr.contentWindow || m.origin !== YT) return; let d; try { d = JSON.parse(m.data); } catch (e) { return; } if (!heard) { heard = 1; ['onError', 'onStateChange'].forEach(x => post({ event: 'command', func: 'addEventListener', args: [x] })); }
          if (d.event === 'onError') return end(`YouTube will not play it here (code ${d.info})`); const st = d.event === 'onStateChange' ? d.info : d.info?.playerState; if (st === 1 && !ok) ok = setTimeout(() => end('plays'), 3500); };
        addEventListener('message', hear);
      }); if (VC.stop !== me || !$('#vcv')) return; draw();
    }
    $('#vcv').hidden = true; $('#vcn').textContent = ''; $('#vcs').textContent += ' Test finished.'; $('#vcs').scrollIntoView({ block: 'center' });
  };
}
