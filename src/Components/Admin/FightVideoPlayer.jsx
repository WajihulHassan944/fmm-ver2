import React, { useEffect, useRef } from 'react';
import { youTubeId, youTubeStart } from '@/Utils/fightVideosApi';

const YOUTUBE = 'https://www.youtube.com';

// The same embedded YouTube player FM INSTANT PLAY uses. Reports what really happened: 'yes' once the
// footage is running, 'no' if YouTube refuses, 'late' if nothing started in time.
export default function FightVideoPlayer({ link, title, muted = false, onResult }) {
  const frame = useRef(null);
  const report = useRef(onResult);
  useEffect(() => { report.current = onResult; });

  const id = youTubeId(link);
  const start = youTubeStart(link);

  useEffect(() => {
    if (!id) return undefined;
    let heard = false;
    let done = false;
    const finish = (result, code) => { if (done) return; clearTimeout(late); done = result !== 'late'; report.current?.(result, code); }; // a late video may still start
    const post = (message) => {
      try { frame.current?.contentWindow?.postMessage(JSON.stringify({ ...message, id: 1, channel: 'widget' }), YOUTUBE); } catch { /* not ready yet */ }
    };
    const poll = setInterval(() => { if (!heard) post({ event: 'listening' }); }, 250);
    const late = setTimeout(() => finish('late'), 20000);
    const listen = (event) => {
      if (event.origin !== YOUTUBE || event.source !== frame.current?.contentWindow) return;
      let data;
      try { data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data; } catch { return; }
      if (!heard && data?.event && data.event !== 'readyToListen') {
        heard = true;
        ['onError', 'onStateChange'].forEach((name) => post({ event: 'command', func: 'addEventListener', args: [name] }));
      }
      if (data?.event === 'onError') return finish('no', data.info);
      const state = data?.event === 'onStateChange' ? data.info : data?.info?.playerState;
      if (state === 1 && (data?.info?.currentTime ?? 1) > 0) finish('yes');
      return undefined;
    };
    window.addEventListener('message', listen);
    return () => { done = true; clearInterval(poll); clearTimeout(late); window.removeEventListener('message', listen); };
  }, [id, start]);

  if (!id) return null;
  const origin = typeof window === 'undefined' ? '' : encodeURIComponent(window.location.origin);
  return (
    <div style={{ position: 'relative', width: '100%', aspectRatio: '16 / 9', background: '#000', borderRadius: 10, overflow: 'hidden' }}>
      <iframe
        key={`${id}-${start}`}
        ref={frame}
        title={title || 'Fight video preview'}
        src={`${YOUTUBE}/embed/${id}?autoplay=1&start=${start}&playsinline=1&rel=0&enablejsapi=1${muted ? '&mute=1' : ''}&origin=${origin}`}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
      />
    </div>
  );
}
