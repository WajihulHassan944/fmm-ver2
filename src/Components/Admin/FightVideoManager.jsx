import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { FaCheckCircle, FaPlay, FaSyncAlt, FaVideo } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { fightVideosApi } from '@/Utils/fightVideosApi';
import FightVideoPlayer from './FightVideoPlayer';

export const VIDEO_STATUS = {
  ready: ['Ready', 'is-success'],
  approval: ['Needs your approval', 'is-warning'],
  restricted: ['Restricted', 'is-danger'],
  broken: ['Broken', 'is-danger'],
  missing: ['Missing', 'is-danger'],
  unchecked: ['Not checked', 'is-neutral'],
};
const FILTERS = ['missing', 'broken', 'restricted', 'approval', 'unchecked', 'ready'];
const title = (fight) => `${fight?.matchFighterA || 'Fighter A'} vs ${fight?.matchFighterB || 'Fighter B'}`;
const fightKey = (fight) => String(fight?._id || fight?.id || '');

export function VideoBadge({ video }) {
  if (!video) return <span className="admin-status-badge is-neutral">—</span>;
  const [label, tone] = VIDEO_STATUS[video.status] || VIDEO_STATUS.unchecked;
  return <span className={`admin-status-badge ${tone}`}>{label}</span>;
}

// Links and check results for the registry. "off" means the server does not have this feature yet.
export function useFightVideos() {
  const [videos, setVideos] = useState({});
  const [off, setOff] = useState('');
  const merge = useCallback((rows) => setVideos((old) => ({ ...old, ...Object.fromEntries(rows.map((row) => [row.id, row])) })), []);
  const load = useCallback(async () => {
    try {
      const data = await fightVideosApi.list();
      setVideos(Object.fromEntries((data.videos || []).map((row) => [row.id, row])));
      setOff('');
    } catch (error) {
      setOff(error.status === 404 ? 'Fight Video Management turns on when the new game server version is released.' : `Fight videos could not be loaded. ${error.message}`);
    }
  }, []);
  return { videos, off, load, merge };
}

// The filter bar, with the three actions that work on many fights at once.
export function FightVideoFilter({ matches, videos, off, filter, onFilter, merge }) {
  const [busy, setBusy] = useState('');
  const [progress, setProgress] = useState('');
  const [playing, setPlaying] = useState(null);
  const run = useRef(0);
  const answer = useRef(null);
  useEffect(() => () => { run.current += 1; answer.current?.('stop'); }, []);

  if (off) return <section className="admin-table-panel" style={{ marginBottom: 22, padding: 18 }}><strong><FaVideo /> Fight Video Management</strong><p style={{ margin: '8px 0 0' }}>{off}</p></section>;

  const rows = matches.map((fight) => ({ fight, video: videos[fightKey(fight)] })).filter((row) => row.video);
  const count = (status) => rows.filter((row) => row.video.status === status).length;
  const playable = rows.filter((row) => row.video.playing).length;
  const better = rows.filter((row) => row.video.better);
  const linked = rows.filter((row) => row.video.ytId);

  const stop = () => { run.current += 1; answer.current?.('stop'); setPlaying(null); setBusy(''); };
  const begin = (name) => { run.current += 1; setBusy(name); setProgress('Starting.'); return run.current; };

  const checkAll = async () => {
    const me = begin('check');
    let late = 0;
    try {
      for (let i = 0; i < linked.length; i += 6) {
        if (run.current !== me) return;
        setProgress(`Checking ${Math.min(i + 6, linked.length)} of ${linked.length} links.`);
        const data = await fightVideosApi.check(linked.slice(i, i + 6).map(({ video }) => ({ id: video.id, ytId: video.ytId })));
        late += data.videos.filter((row) => row.late).length;
        merge(data.videos);
      }
      setProgress(late ? `Finished. YouTube did not answer for ${late}, so those were left as they were.` : `Finished. All ${linked.length} links were checked.`);
    } catch (error) { setProgress(error.message); }
    setBusy('');
  };

  // Really plays each video for a moment, with the sound off, and records what happened.
  const testPlayback = async () => {
    const list = linked.filter(({ video }) => ['ready', 'approval', 'unchecked'].includes(video.status) || video.plays === 'no');
    const me = begin('play');
    const total = { yes: 0, no: 0, late: 0 };
    try {
      for (const [i, { fight, video }] of list.entries()) {
        setProgress(`Playing ${i + 1} of ${list.length}: ${title(fight)}. ${total.yes} play, ${total.no} refused.`);
        const result = await new Promise((resolve) => { answer.current = resolve; setPlaying({ link: video.link, name: title(fight) }); });
        if (run.current !== me) return;
        total[result] += 1;
        if (result !== 'late') merge((await fightVideosApi.check([{ id: video.id, ytId: video.ytId, plays: result }])).videos);
      }
      setProgress(`Finished. ${total.yes} played, ${total.no} were refused by YouTube${total.late ? `, ${total.late} did not start in time and were left as they were` : ''}.`);
    } catch (error) { setProgress(error.message); }
    setPlaying(null);
    setBusy('');
  };

  const useOfficial = async () => {
    const me = begin('official');
    let saved = 0;
    try {
      for (const { fight, video } of better) {
        if (run.current !== me) return;
        setProgress(`Saving the official video for ${title(fight)}.`);
        merge([(await fightVideosApi.save(video.id, { link: video.better })).video]);
        saved += 1;
      }
      setProgress(`Finished. ${saved} official videos were saved to the registry.`);
    } catch (error) { setProgress(`${saved} saved. ${error.message}`); }
    setBusy('');
  };

  return (
    <section className="admin-table-panel" aria-label="Fight Video Management" style={{ marginBottom: 22 }}>
      <div style={{ padding: '18px 18px 0' }}>
        <strong style={{ fontSize: 18 }}><FaVideo /> Fight Video Management</strong>
        <p style={{ margin: '6px 0 0' }}>{!rows.length ? 'Loading fight videos.' : <>{playable} of {rows.length} fights have a real video ready for FM INSTANT PLAY. Every other scored fight uses the animation.</>}</p>
      </div>
      <div role="group" aria-label="Filter fights by video" style={{ display: 'flex', flexWrap: 'wrap', gap: 8, padding: 18 }}>
        {['all', ...FILTERS].map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={filter === key}
            onClick={() => onFilter(key)}
            className="admin-action-secondary"
            style={{ minHeight: 44, ...(filter === key ? { outline: '3px solid #ff4056', outlineOffset: 1 } : {}) }}
          >
            {key === 'all' ? `All videos (${rows.length})` : `${VIDEO_STATUS[key][0]} (${count(key)})`}
          </button>
        ))}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, padding: '0 18px 18px' }}>
        <button type="button" className="admin-action-secondary" style={{ minHeight: 44 }} disabled={Boolean(busy) || !linked.length} onClick={checkAll}><FaSyncAlt className={busy === 'check' ? 'xp-spin' : ''} /> Check all links</button>
        <button type="button" className="admin-action-secondary" style={{ minHeight: 44 }} disabled={Boolean(busy) || !linked.length} onClick={testPlayback}><FaPlay /> Test playback</button>
        {better.length > 0 && <button type="button" className="admin-action-secondary" style={{ minHeight: 44 }} disabled={Boolean(busy)} onClick={useOfficial}><FaCheckCircle /> Save {better.length} official {better.length === 1 ? 'replacement' : 'replacements'}</button>}
        {busy && <button type="button" className="admin-action-secondary" style={{ minHeight: 44 }} onClick={() => { stop(); setProgress('Stopped.'); }}>Stop</button>}
      </div>
      {progress && <p role="status" style={{ margin: 0, padding: '0 18px 18px' }}>{progress}</p>}
      {playing && <div style={{ maxWidth: 560, padding: '0 18px 18px' }}><FightVideoPlayer key={playing.link + playing.name} link={playing.link} title={`${playing.name}, fight video`} muted onResult={(result) => answer.current?.(result)} /></div>}
    </section>
  );
}

// One fight: see what is wrong, try a link in the embedded player, then save it.
export function FightVideoEditor({ fight, video, onClose, onSaved }) {
  const [link, setLink] = useState(video?.link || '');
  const [found, setFound] = useState(video?.ytId ? { ...video, link: video.link } : null);
  const [preview, setPreview] = useState('');
  const [plays, setPlays] = useState('');
  const [approved, setApproved] = useState(Boolean(video?.approved));
  const [busy, setBusy] = useState('');
  const [problem, setProblem] = useState('');
  const asked = useRef(0);

  useEffect(() => {
    const key = (event) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [onClose]);

  const value = link.trim();
  const same = found?.link === value;
  const needsApproval = same && found.id && !found.official && ['approval', 'ready'].includes(found.status);

  const edit = (next) => { asked.current += 1; setLink(next); setFound(null); setPreview(''); setPlays(''); setProblem(''); setApproved(false); setBusy(''); };
  const look = async (next = value) => {
    const me = asked.current;
    setBusy('look'); setProblem(''); setPreview(''); setPlays('');
    try {
      const result = await fightVideosApi.look(next);
      if (asked.current !== me) return;
      setFound({ ...result, link: next });
      if (['ready', 'approval'].includes(result.status) || result.plays === 'no') setPreview(next); else setProblem(result.why);
    } catch (error) { if (asked.current === me) setProblem(error.message); }
    if (asked.current === me) setBusy('');
  };
  const onResult = (result) => {
    setPlays(result);
    if (result === 'no') setProblem('YouTube refused to play this video here, so it will not be offered in the game. Please try another link.');
    if (result === 'late') setProblem('The video did not start by itself. If you see a play button, click it. If it plays, you can save.');
  };
  const save = async (next) => {
    setBusy('save'); setProblem('');
    try {
      const data = await fightVideosApi.save(video.id, { link: next, ...(next ? { allowed: approved, ...(plays === 'yes' ? { plays } : {}) } : {}) });
      onSaved(data.video);
      toast.success(!next ? 'Video removed. This fight uses the animation.' : data.video.status === 'ready' ? 'Saved. Real Fight is now available for this fight.' : 'Saved. It stays out of the game until you approve it.');
      onClose();
    } catch (error) { setProblem(error.message); setBusy(''); }
  };
  const markRefused = async () => {
    setBusy('save');
    try { const data = await fightVideosApi.check([{ id: video.id, ytId: video.ytId, plays: 'no' }]); onSaved(data.videos[0]); onClose(); } catch (error) { setProblem(error.message); setBusy(''); }
  };

  // Drawn at the top of the page, so the back office menu never covers it.
  return createPortal(
    <div className="admin-modal-backdrop admin-shadow-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="admin-shadow-details-modal" role="dialog" aria-modal="true" aria-label={`Fight video for ${title(fight)}`} style={{ padding: 24, maxWidth: 720 }}>
        <button type="button" className="admin-modal-close" aria-label="Close" onClick={onClose}>×</button>
        <div className="admin-shadow-detail-copy" style={{ padding: 0 }}>
          <span>Fight video</span>
          <h3>{title(fight)}</h3>
          <div style={{ margin: '10px 0' }}><VideoBadge video={video} /></div>
          <p>{video.why}{video.channel ? ` Channel: ${video.channel}.` : ''}</p>
          {video.better && <p>An official upload of this fight was found{video.playing === video.better ? ', and the game is already playing it' : ''}. Save it here to update the registry.</p>}
        </div>
        <label style={{ display: 'block', margin: '14px 0' }}>
          <span style={{ display: 'block', marginBottom: 6 }}>YouTube video link</span>
          <input type="url" autoComplete="off" value={link} maxLength={300} placeholder="https://www.youtube.com/watch?v=..." onChange={(event) => edit(event.target.value)} style={{ width: '100%', minHeight: 46, padding: '10px 12px', fontSize: 16, borderRadius: 8, border: '1px solid rgba(255,255,255,.3)', background: '#111', color: '#fff' }} />
          <small style={{ display: 'block', marginTop: 6 }}>To skip an introduction, use YouTube&apos;s Share button and tick Start at.</small>
        </label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
          <button type="button" className="admin-action-secondary" style={{ minHeight: 44 }} disabled={!value || Boolean(busy)} onClick={() => look()}><FaPlay /> {busy === 'look' ? 'Checking.' : 'Preview video'}</button>
          {video.better && value !== video.better && <button type="button" className="admin-action-secondary" style={{ minHeight: 44 }} disabled={Boolean(busy)} onClick={() => { edit(video.better); look(video.better); }}><FaCheckCircle /> Try the official video</button>}
        </div>
        {preview && <FightVideoPlayer link={preview} title={`${title(fight)}, fight video preview`} onResult={onResult} />}
        {preview && same && <p style={{ margin: '12px 0' }}><strong>{found.title || 'YouTube video'}</strong><br />Channel: {found.channel || 'not given'}. {found.official ? 'This is an official channel.' : 'This channel is not on the official list.'}{plays === 'yes' ? ' The video is playing.' : ''}</p>}
        {needsApproval && (
          <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', margin: '12px 0' }}>
            <input type="checkbox" checked={approved} onChange={(event) => setApproved(event.target.checked)} style={{ width: 22, height: 22, flex: 'none' }} />
            <span>I confirm Fantasy MMAdness is authorized to show this video.</span>
          </label>
        )}
        {problem && <p role="alert" style={{ margin: '12px 0', color: '#ffb4a8' }}>{problem}</p>}
        <footer style={{ display: 'flex', flexWrap: 'wrap', gap: 8, padding: '14px 0 0' }}>
          <button type="button" className="admin-action-secondary" disabled={Boolean(busy) || !same || !value || !preview || !plays || plays === 'no'} onClick={() => save(value)}><FaCheckCircle /> {busy === 'save' ? 'Saving.' : 'Save video'}</button>
          {plays === 'no' && value === video.link && <button type="button" className="admin-action-secondary" disabled={Boolean(busy)} onClick={markRefused}>Mark as restricted</button>}
          {video.link && <button type="button" className="admin-action-danger" disabled={Boolean(busy)} onClick={() => { if (window.confirm(`Remove the video link from ${title(fight)}? The animation stays available.`)) save(''); }}>Remove video</button>}
          <button type="button" className="admin-action-secondary" onClick={onClose}>Close</button>
        </footer>
      </section>
    </div>,
    document.body,
  );
}
