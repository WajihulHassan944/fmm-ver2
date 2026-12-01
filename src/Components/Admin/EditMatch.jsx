import React, { useState, useEffect } from 'react';
import { FaCalendarAlt, FaCheck, FaClock, FaFistRaised, FaFilm, FaImage, FaSlidersH, FaLayerGroup, FaSave, FaTrophy, FaUsers } from 'react-icons/fa';
import { FMCoin as FaCoins } from '@/Components/Common/FMCoin';
import CombatFighterSelect from './CombatFighterSelect';
import { combatFightersApi } from '@/Utils/combatFightersApi';
import OptimizedImage from '@/Components/Common/OptimizedImage';
import { getCombatFighterId, getCombatFighterImage, getCombatFighterName, normalizeCombatCategory } from '@/Utils/combatFightersApi';
import { adminHeaders } from '@/Utils/authFetch';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://fantasymmadness-game-server-three.vercel.app';
const FALLBACK_A = '/images/fmm-experience/fighter-action-red.webp';
const FALLBACK_B = '/images/fmm-experience/fighter-action-blue.webp';
const FALLBACK_PROMOTION = 'https://res.cloudinary.com/dqi6vk2vn/image/upload/v1743561422/home/qf8hkfqxlaobsriijvmj.png';

const resolveDisplayCategory = (category, categoryTwo) => {
  if (categoryTwo === 'kickboxing' || categoryTwo === 'Bare-knuckle') return categoryTwo;
  return category || 'boxing';
};

const previewSource = (value, fallback) => {
  if (typeof File !== 'undefined' && value instanceof File) return URL.createObjectURL(value);
  return value || fallback;
};

const usePhotoPreview = (value, fallback) => {
  const [preview, setPreview] = useState('');
  useEffect(() => {
    if (typeof File === 'undefined' || !(value instanceof File)) {
      setPreview(value || fallback);
      return;
    }
    const url = URL.createObjectURL(value);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [value, fallback]);
  return preview || fallback;
};

const stringifyScoreConfig = (value) => {
  if (!value || (typeof value === 'object' && Object.keys(value).length === 0)) return '';
  try { return JSON.stringify(value, null, 2); } catch { return ''; }
};

const parseScoreConfig = (label, value) => {
  if (!String(value || '').trim()) return null;
  try { return JSON.parse(value); } catch (error) { throw new Error(`${label} must be valid JSON before saving.`); }
};

const getFighterNameSafe = (fighter) => fighter ? getCombatFighterName(fighter) : '';

const EditMatch = ({ matchId, isShadow }) => {
  const [match, setMatch] = useState(null);
  const [matchStatus, setMatchStatus] = useState('idle');
  const [loadError, setLoadError] = useState('');
  const [needsLogin, setNeedsLogin] = useState(false);

  useEffect(() => {
    if (isShadow) return;
    let active = true;
    setMatchStatus('loading');
    fetch(`${API_BASE}/api/admin/matches/${matchId}`, { headers: adminHeaders() })
      .then((response) => response.json().then((data) => ({ ok: response.ok, status: response.status, data })))
      .then(({ ok, status, data }) => {
        if (!active) return;
        if (status === 401) setNeedsLogin(true);
        if (!ok) throw new Error(data?.message || 'Fight not found.');
        setMatch(data.match);
        setMatchStatus('succeeded');
      })
      .catch((error) => { if (active) { setLoadError(error.message); setMatchStatus('failed'); } });
    return () => { active = false; };
  }, [matchId, isShadow]);

  const [formData, setFormData] = useState({
    matchCategory: 'boxing',
    matchName: '',
    matchFighterA: '',
    matchFighterB: '',
    fighterAId: '',
    fighterBId: '',
    matchDescription: '',
    matchVideoUrl: '',
    matchPromotionalVideoUrl: '',
    matchStatus: '',
    matchShadowStatus: '',
    matchShadowOpenStatus: '',
    matchDate: '',
    matchTime: '',
    timeTba: false,
    matchTokens: '',
    pot: '',
    addToShadowTemplates: false,
    fighterAImage: null,
    fighterBImage: null,
    promotionBackground: null,
    maxRounds: '',
    matchCategoryTwo: '',
    BoxingMatch: '',
    MMAMatch: '',
  });

  const [buttonText, setButtonText] = useState('Edit Match');
  const [photoSaving, setPhotoSaving] = useState('');
  const [displayCategory, setDisplayCategory] = useState('boxing');
  const [selectedFighterA, setSelectedFighterA] = useState(null);
  const [selectedFighterB, setSelectedFighterB] = useState(null);

  const getFighterRef = (record, side) => {
    const resolved = side === 'A' ? record?.fighterA || record?.fighterAId : record?.fighterB || record?.fighterBId;
    return resolved && typeof resolved === 'object' ? resolved : null;
  };

  const getFighterRefId = (record, side) => {
    const ref = getFighterRef(record, side);
    if (ref) return getCombatFighterId(ref);
    const raw = side === 'A' ? record?.fighterAId : record?.fighterBId;
    return typeof raw === 'string' ? raw : '';
  };

  const chooseFighter = (side, fighter) => {
    const id = getCombatFighterId(fighter);
    const name = getCombatFighterName(fighter);
    if (side === 'A') {
      setSelectedFighterA(fighter);
      setFormData((current) => ({ ...current, fighterAId: id, matchFighterA: name, fighterAImage: getCombatFighterImage(fighter) || null }));
    } else {
      setSelectedFighterB(fighter);
      setFormData((current) => {
        const previous = current.matchFighterB || '';
        const title = current.matchName || '';
        const autoTitle = previous && current.matchFighterA && title.toLowerCase().includes(previous.toLowerCase()) && title.toLowerCase().includes(current.matchFighterA.toLowerCase());
        return { ...current, fighterBId: id, matchFighterB: name, fighterBImage: getCombatFighterImage(fighter) || null,
          matchName: autoTitle ? title.replace(previous, name) : title };
      });
    }
  };

  useEffect(() => {
    if (isShadow) return;
    if (!match) return;
    setFormData((current) => ({
      ...current,
      matchCategory: match.matchCategory || 'boxing',
      matchName: match.matchName || '',
      matchFighterA: match.matchFighterA || getFighterNameSafe(getFighterRef(match, 'A')) || '',
      matchFighterB: match.matchFighterB || getFighterNameSafe(getFighterRef(match, 'B')) || '',
      fighterAId: getFighterRefId(match, 'A'),
      fighterBId: getFighterRefId(match, 'B'),
      matchDescription: match.matchDescription || '',
      matchVideoUrl: match.matchVideoUrl || '',
      matchPromotionalVideoUrl: match.matchPromotionalVideoUrl || match.promotionalVideoUrl || '',
      matchStatus: match.matchStatus || '',
      matchShadowStatus: match.matchShadowStatus || '',
      matchShadowOpenStatus: match.matchShadowOpenStatus || '',
      matchDate: match.matchDate ? String(match.matchDate).slice(0, 10) : current.matchDate,
      matchTime: match.matchTime || '',
      timeTba: match.timeTba === true || String(match.timeTba).toLowerCase() === 'true' || !match.matchTime,
      matchTokens: match.optionalPrizeEntryFee ?? match.matchTokens ?? current.matchTokens,
      pot: match.pot ?? current.pot,
      fighterAImage: match.fighterAImage || null,
      fighterBImage: match.fighterBImage || null,
      promotionBackground: match.promotionBackground || null,
      maxRounds: match.maxRounds || '',
      matchCategoryTwo: match.matchCategoryTwo || '',
      BoxingMatch: stringifyScoreConfig(match.BoxingMatch),
      MMAMatch: stringifyScoreConfig(match.MMAMatch),
      addToShadowTemplates: false,
    }));
    setSelectedFighterA(getFighterRef(match, 'A'));
    setSelectedFighterB(getFighterRef(match, 'B'));
    setDisplayCategory(resolveDisplayCategory(match.matchCategory, match.matchCategoryTwo));
  }, [match, isShadow]);

  useEffect(() => {
    if (!isShadow) return;
    const fetchShadowMatches = async () => {
        try {
          let specificMatch = null;
          const singleResponse = await fetch(`${API_BASE}/api/shadow/${matchId}`, { headers: adminHeaders() });
          if (singleResponse.ok) {
            const singleData = await singleResponse.json();
            specificMatch = singleData?.match || singleData;
          }
          if (!specificMatch) {
            const response = await fetch(`${API_BASE}/shadow`, { headers: adminHeaders() });
            const data = await response.json();
            specificMatch = (Array.isArray(data) ? data : []).find((item) => String(item?._id || item?.id) === String(matchId));
          }
          if (specificMatch) {
            setFormData((current) => ({
              ...current,
              matchCategory: specificMatch.matchCategory || 'boxing',
              matchName: specificMatch.matchName || '',
              matchFighterA: specificMatch.matchFighterA || getFighterNameSafe(getFighterRef(specificMatch, 'A')) || '',
              matchFighterB: specificMatch.matchFighterB || getFighterNameSafe(getFighterRef(specificMatch, 'B')) || '',
              fighterAId: getFighterRefId(specificMatch, 'A'),
              fighterBId: getFighterRefId(specificMatch, 'B'),
              matchDescription: specificMatch.matchDescription || '',
              matchVideoUrl: specificMatch.matchVideoUrl || '',
              matchPromotionalVideoUrl: specificMatch.matchPromotionalVideoUrl || specificMatch.promotionalVideoUrl || '',
              matchStatus: specificMatch.matchStatus || '',
              matchShadowStatus: specificMatch.matchShadowStatus || '',
              matchShadowOpenStatus: specificMatch.matchShadowOpenStatus || '',
              fighterAImage: specificMatch.fighterAImage || null,
              fighterBImage: specificMatch.fighterBImage || null,
              promotionBackground: specificMatch.promotionBackground || null,
              maxRounds: specificMatch.maxRounds || '',
              matchCategoryTwo: specificMatch.matchCategoryTwo || '',
              BoxingMatch: stringifyScoreConfig(specificMatch.BoxingMatch),
              MMAMatch: stringifyScoreConfig(specificMatch.MMAMatch),
              addToShadowTemplates: false,
            }));
            setSelectedFighterA(getFighterRef(specificMatch, 'A'));
            setSelectedFighterB(getFighterRef(specificMatch, 'B'));
            setDisplayCategory(resolveDisplayCategory(specificMatch.matchCategory, specificMatch.matchCategoryTwo));
          }
        } catch (error) {
          console.error('Error fetching shadow matches:', error);
        }
      };
      fetchShadowMatches();
  }, [isShadow, matchId]);

  const handleChange = (event) => {
    const { name, value, files } = event.target;
    if (files && !files[0]) return;
    if (name === 'matchCategory') {
      let categoryOne = value;
      let categoryTwo = '';

      setDisplayCategory(value);

      if (value === 'kickboxing') {
        categoryOne = 'mma';
        categoryTwo = 'kickboxing';
      } else if (value === 'Bare-knuckle') {
        categoryOne = 'boxing';
        categoryTwo = 'Bare-knuckle';
      }

      setFormData((current) => ({ ...current, matchCategory: categoryOne, matchCategoryTwo: categoryTwo }));
      return;
    }

    setFormData((current) => ({ ...current, [name]: files ? files[0] : value }));
  };

  // Fighter photos belong to the shared library. Save them through the same
  // working endpoint as Fighter Library, without calling the broken editMatch upload.
  const saveLibraryPhoto = async (side) => {
    const id = side === 'A' ? formData.fighterAId : formData.fighterBId;
    const file = side === 'A' ? formData.fighterAImage : formData.fighterBImage;
    if (!id) return alert('Select an existing fighter from the Fighter Library first.');
    if (!(file instanceof File)) return alert('Choose a new photo first.');
    if (!file.type.startsWith('image/') || file.size > 5 * 1024 * 1024) return alert('Choose an image smaller than 5 MB.');
    setPhotoSaving(side);
    try {
      const payload = new FormData();
      payload.append('image', file);
      await combatFightersApi.update(id, payload);
      alert('Fighter Library photo saved. Refresh the fight page to see the updated image.');
      window.location.reload();
    } catch (error) {
      alert('Fighter Library photo could not be saved: ' + (error?.message || 'Unknown error'));
    } finally { setPhotoSaving(''); }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const url = isShadow ? `${API_BASE}/editShadow` : `${API_BASE}/editMatch`;
    const matchTimeEST = formData.timeTba ? '' : formData.matchTime;
    const matchDate = formData.matchDate?.split('T')[0];

    let parsedBoxingMatch = null;
    let parsedMMAMatch = null;
    try {
      parsedBoxingMatch = parseScoreConfig('Boxing scoring JSON', formData.BoxingMatch);
      parsedMMAMatch = parseScoreConfig('MMA scoring JSON', formData.MMAMatch);
    } catch (validationError) {
      alert(validationError.message);
      return;
    }

    const financeFields = isShadow ? [] : ['matchTokens', 'pot'].map((field) => [
      field, String(formData[field] ?? '').trim() || '0',
    ]);
    if (financeFields.some(([, amount]) => !Number.isFinite(Number(amount)) || Number(amount) < 0)) {
      alert('Enter a non-negative amount for Match FM COINS and Pot. Use 0 for no entry cost or no prize pot.');
      return;
    }

    const data = new FormData();
    data.append('matchId', matchId);
    data.append('matchCategory', formData.matchCategory);
    data.append('matchCategoryTwo', formData.matchCategoryTwo);
    data.append('matchName', formData.matchName);
    data.append('matchFighterA', formData.matchFighterA);
    data.append('matchFighterB', formData.matchFighterB);
    data.append('fighterAId', formData.fighterAId || '');
    data.append('fighterBId', formData.fighterBId || '');
    data.append('matchDescription', formData.matchDescription);
    data.append('matchVideoUrl', formData.matchVideoUrl || '');
    data.append('matchPromotionalVideoUrl', formData.matchPromotionalVideoUrl || '');
    data.append('matchStatus', formData.matchStatus || '');
    data.append('matchShadowStatus', formData.matchShadowStatus || '');
    data.append('matchShadowOpenStatus', formData.matchShadowOpenStatus || '');
    if (parsedBoxingMatch) data.append('BoxingMatch', JSON.stringify(parsedBoxingMatch));
    if (parsedMMAMatch) data.append('MMAMatch', JSON.stringify(parsedMMAMatch));
    // Only send newly selected image files. Existing URLs are not multipart uploads
    // and must remain untouched when the admin edits other fight fields.
    // Photos are saved separately to Fighter Library; never resend them in editMatch.
    data.append('maxRounds', formData.maxRounds);
    if (formData.promotionBackground instanceof File) data.append('promotionBackground', formData.promotionBackground);
    data.append('addToShadow', formData.addToShadowTemplates);

    if (!isShadow) {
      data.append('matchDate', matchDate);
      data.append('matchTime', matchTimeEST);
      data.append('timeTba', String(formData.timeTba));
      for (const [field, amount] of financeFields) data.append(field, amount);
    }

    setButtonText('Updating, please wait...');

    try {
      // The normal Save Fight button must save newly selected fighter photos too.
      // Preserve every other field and the existing right-hand editing controls.
      for (const side of ['A', 'B']) {
        const photo = formData[`fighter${side}Image`];
        if (!(photo instanceof File)) continue;
        if (!photo.type.startsWith('image/') || photo.size > 5 * 1024 * 1024) {
          throw new Error(`Fighter ${side} photo must be an image smaller than 5 MB.`);
        }
        const fighterId = formData[`fighter${side}Id`];
        if (fighterId) {
          const upload = new FormData();
          upload.append('image', photo);
          await combatFightersApi.update(fighterId, upload);
        } else {
          // Legacy fights without a library ID use the existing editMatch image upload.
          data.append(`fighter${side}Image`, photo);
        }
      }
      const response = await fetch(url, { headers: adminHeaders(), method: 'POST', body: data });

      if (response.ok) {
        const result = await response.json();
        console.log('Response received:', result);
        if (financeFields.length) {
          const savedResponse = await fetch(`${API_BASE}/api/admin/matches/${matchId}`, {
            headers: adminHeaders(),
            cache: 'no-store',
          }).catch(() => null);
          const savedData = savedResponse?.ok ? await savedResponse.json().catch(() => null) : null;
          if (!savedData?.match) {
            alert('The server accepted the edit, but the saved amounts could not be verified. Reopen the fight before retrying.');
            return;
          }
          if (financeFields.some(([field, amount]) =>
            savedData.match[field] == null || Number(savedData.match[field]) !== Number(amount)
          )) {
            alert('The saved Match FM COINS or Pot differs from what you entered. Your inputs are still here.');
            return;
          }
        }
        alert('Match updated successfully!');

        // Everything below only fires more requests / reloads the page after
        // the edit is already confirmed saved — none of it should be able to
        // trigger the "lost connection" catch above it. A reload mid-flight
        // can abort an in-progress shadow-sync fetch and throw, which used to
        // land in that catch and falsely tell you the edit itself failed.
        try {
          if (formData.addToShadowTemplates && match?.shadowTemplatesAdditionStatus === false) {
            const shadowData = new FormData();
            shadowData.append('matchCategory', formData.matchCategory);
            shadowData.append('matchCategoryTwo', formData.matchCategoryTwo);
            shadowData.append('matchName', formData.matchName);
            shadowData.append('matchFighterA', formData.matchFighterA);
            shadowData.append('matchFighterB', formData.matchFighterB);
            shadowData.append('fighterAId', formData.fighterAId || '');
            shadowData.append('fighterBId', formData.fighterBId || '');
            shadowData.append('matchDescription', formData.matchDescription);
            shadowData.append('matchVideoUrl', formData.matchVideoUrl);
            shadowData.append('maxRounds', formData.maxRounds);
            shadowData.append('matchType', 'SHADOW');
            shadowData.append('fighterAImageUrl', formData.fighterAImage ? formData.fighterAImage : match?.fighterAImage);
            shadowData.append('fighterBImageUrl', formData.fighterBImage ? formData.fighterBImage : match?.fighterBImage);
            shadowData.append('fighterAImageDeleteUrlFromReq', match.fighterAImageDeleteUrl);
            shadowData.append('fighterBImageDeleteUrlFromReq', match.fighterBImageDeleteUrl);
            shadowData.append('promotionBackgroundUrl', match.promotionBackground);
            shadowData.append('promotionBackgroundDeleteUrlFromReq', formData.promotionBackground ? formData.promotionBackground : match.promotionBackgroundDeleteUrl);
            shadowData.append('BoxingMatch', JSON.stringify(match.BoxingMatch));
            shadowData.append('MMAMatch', JSON.stringify(match.MMAMatch));
            shadowData.append('notify', true);

            const shadowResponse = await fetch(`${API_BASE}/addShadow`, { headers: adminHeaders(), method: 'POST', body: shadowData });

            if (shadowResponse.ok) alert('Fight added to shadow templates successfully.');
            else console.warn('Failed to add fight to shadow templates.');
          }
        } catch (shadowError) {
          console.warn('Shadow-template sync after edit failed (edit itself already saved):', shadowError);
        }

        window.location.reload();
      } else {
        const errorData = await response.json().catch(() => ({}));
        if (response.status === 401) {
          window.localStorage.removeItem('adminAuthToken');
          window.localStorage.removeItem('adminToken');
          window.sessionStorage.setItem('adminLoginNotice', 'Your admin session expired. Sign in again and reopen this fight to save your edits.');
          const next = window.location.pathname + window.location.search;
          window.location.assign(`/administration/login?reason=session-expired&next=${encodeURIComponent(next)}`);
          return;
        }
        alert(errorData.message || 'Failed to update match.');
      }
    } catch (error) {
      console.error('Error updating match:', error);
      alert(`Lost connection while saving this edit: ${error?.message || 'Network request failed'}. Check the Fight Registry before retrying to avoid duplicate updates.`);
    } finally {
      setButtonText('Edit Match');
    }
  };

  const fighterAPreview = usePhotoPreview(formData.fighterAImage, getCombatFighterImage(selectedFighterA) || FALLBACK_A);
  const fighterBPreview = usePhotoPreview(formData.fighterBImage, getCombatFighterImage(selectedFighterB) || FALLBACK_B);

  // Never let the form render as if it's a real record until we've actually
  // matched matchId to a fight — that blank/default state is what silently
  // wiped edits on newly created fights (see fetch-guard fix above).
  if (!isShadow && !match) {
    return (
      <div className="admin-edit-fight-workspace">
        <section className="admin-edit-fight-banner">
          <div><span>Production fight</span><h3>{matchStatus === 'loading' || matchStatus === 'idle' ? 'Loading fight…' : needsLogin ? 'Admin session expired' : 'Fight could not be loaded'}</h3>
          <p>{matchStatus === 'loading' || matchStatus === 'idle' ? 'Fetching the latest fight registry.' : loadError || `No fight with id ${matchId} was found. Try reopening this page.`}</p>
          {needsLogin && <a href={`/administration/login?reason=session-expired&next=${encodeURIComponent(`/administration/DeleteUpdateMatches?matchId=${matchId}`)}`}>Sign in to edit this fight</a>}</div>
        </section>
      </div>
    );
  }

  return (
    <div className="admin-edit-fight-workspace">
      <section className="admin-edit-fight-banner">
        <div>
          <span>{isShadow ? 'Shadow template' : 'Production fight'}</span>
          <h3>{formData.matchName || 'Edit fight record'}</h3>
          <p>Every original edit field and submission flow remains available in a structured fight-operations form.</p>
        </div>
        <div className="admin-edit-fight-faceoff" aria-hidden="true">
          <OptimizedImage src={fighterAPreview} fallbackSrc={FALLBACK_A} alt="" width={86} height={86} sizes="86px" />
          <b>VS</b>
          <OptimizedImage src={fighterBPreview} fallbackSrc={FALLBACK_B} alt="" width={86} height={86} sizes="86px" />
        </div>
      </section>

      <form className="admin-edit-fight-form" onSubmit={handleSubmit}>
        <section className="admin-edit-form-section">
          <header><span><FaLayerGroup /></span><div><small>Fight identity</small><h4>Core match details</h4><p>Update the sport, title, competitors, description, and round configuration.</p></div></header>
          <div className="admin-edit-form-grid">
            <label><span>Select category</span><select name="matchCategory" value={displayCategory} onChange={handleChange}><option value="boxing">Boxing</option><option value="mma">MMA</option><option value="kickboxing">Kickboxing</option><option value="Bare-knuckle">Bare-knuckle</option></select></label>
            <label><span>Match name</span><input type="text" name="matchName" value={formData.matchName} onChange={handleChange} /></label>
            <div className="admin-fighter-select-grid is-wide">
              <CombatFighterSelect label="Fighter A" side="A" value={formData.fighterAId} category={normalizeCombatCategory(formData.matchCategory)} onChange={(fighter) => chooseFighter('A', fighter)} />
              <CombatFighterSelect label="Fighter B" side="B" value={formData.fighterBId} category={normalizeCombatCategory(formData.matchCategory)} onChange={(fighter) => chooseFighter('B', fighter)} />
            </div>
            <label className="admin-edit-promotion-upload">
              <img src={fighterAPreview} alt="Fighter A photo preview" style={{ objectFit: 'contain' }} />
              <div><strong><FaImage /> Replace Fighter A photo</strong><small>Choose a photo, then save the fight.</small></div>
              <input type="file" accept="image/*" name="fighterAImage" onChange={handleChange} />
              <button type="button" disabled={Boolean(photoSaving)} onClick={() => saveLibraryPhoto('A')}>{photoSaving === 'A' ? 'Saving photo…' : 'Save photo to Fighter Library'}</button>
            </label>
            <label className="admin-edit-promotion-upload">
              <img src={fighterBPreview} alt="Fighter B photo preview" style={{ objectFit: 'contain' }} />
              <div><strong><FaImage /> Replace Fighter B photo</strong><small>Choose a photo, then save the fight.</small></div>
              <input type="file" accept="image/*" name="fighterBImage" onChange={handleChange} />
              <button type="button" disabled={Boolean(photoSaving)} onClick={() => saveLibraryPhoto('B')}>{photoSaving === 'B' ? 'Saving photo…' : 'Save photo to Fighter Library'}</button>
            </label>
            <label><span>Legacy fighter A name</span><input type="text" name="matchFighterA" value={formData.matchFighterA} onChange={handleChange} /></label>
            <label><span>Legacy fighter B name</span><input type="text" name="matchFighterB" value={formData.matchFighterB} onChange={handleChange} /></label>
            <label className="is-wide"><span>Match description</span><textarea name="matchDescription" value={formData.matchDescription} onChange={handleChange} rows="5" /></label>
            <label><span>Max rounds</span><input type="number" name="maxRounds" value={formData.maxRounds} onChange={handleChange} /></label>
          </div>
        </section>

        <section className="admin-edit-form-section admin-edit-video-section">
          <header><span><FaFilm /></span><div><small>Video & visibility</small><h4>Fight video and status</h4><p>Update the regular fight video, promotional video, and public/admin status without leaving this edit screen.</p></div></header>
          <div className="admin-edit-form-grid">
            <label className="is-wide"><span>Fight video URL</span><input type="url" name="matchVideoUrl" value={formData.matchVideoUrl} onChange={handleChange} placeholder="https://youtube.com/watch?v=..." /></label>
            <label className="is-wide"><span>Promotional video URL</span><input type="url" name="matchPromotionalVideoUrl" value={formData.matchPromotionalVideoUrl} onChange={handleChange} placeholder="Optional promo / trailer URL" /></label>
            {!isShadow && <label><span>Public fight status</span><select name="matchStatus" value={formData.matchStatus} onChange={handleChange}><option value="">Keep current</option><option value="Draft">Draft</option><option value="Scheduled">Scheduled</option><option value="Ongoing">Ongoing</option><option value="Live">Live</option><option value="Open">Open</option><option value="Finished">Finished</option><option value="Closed">Closed</option></select></label>}
            {isShadow && <label><span>Shadow status</span><select name="matchShadowStatus" value={formData.matchShadowStatus} onChange={handleChange}><option value="">Keep current</option><option value="Template">Template</option><option value="Open">Open</option><option value="Live">Live</option><option value="Finished">Finished</option><option value="Closed">Closed</option></select></label>}
            {isShadow && <label><span>Shadow open status</span><select name="matchShadowOpenStatus" value={formData.matchShadowOpenStatus} onChange={handleChange}><option value="">Keep current</option><option value="Open">Open</option><option value="Closed">Closed</option><option value="Active">Active</option><option value="Inactive">Inactive</option></select></label>}
          </div>
        </section>

        <section className="admin-edit-form-section admin-edit-scoring-section">
          <header><span><FaSlidersH /></span><div><small>Scoring data</small><h4>Manual scoring configuration</h4><p>Use this only when you need to update stored scoring JSON. Total punches stay manual and separate from head/body punches.</p></div></header>
          <div className="admin-edit-form-grid">
            <label className="is-wide"><span>Boxing scoring JSON</span><textarea name="BoxingMatch" value={formData.BoxingMatch} onChange={handleChange} rows="7" placeholder='{"fighterOneStats":[],"fighterTwoStats":[]}' /></label>
            <label className="is-wide"><span>MMA scoring JSON</span><textarea name="MMAMatch" value={formData.MMAMatch} onChange={handleChange} rows="7" placeholder='{"fighterOneStats":[],"fighterTwoStats":[]}' /></label>
          </div>
        </section>

        {!isShadow && (
          <section className="admin-edit-form-section">
            <header><span><FaCalendarAlt /></span><div><small>Schedule & finance</small><h4>Event configuration</h4><p>Set the date, time, entry cost, and prize pot. A blank amount saves as zero.</p></div></header>
            <div className="admin-edit-form-grid">
              <label><span><FaCalendarAlt /> Match date</span><input type="date" name="matchDate" value={formData.matchDate} onChange={handleChange} /></label>
              <label><span><FaClock /> Match time</span><input type="time" name="matchTime" value={formData.matchTime} onChange={handleChange} disabled={formData.timeTba} /><span className="admin-time-tba"><input type="checkbox" checked={formData.timeTba} onChange={(event) => setFormData((current) => ({ ...current, timeTba: event.target.checked, matchTime: event.target.checked ? '' : current.matchTime }))} /> TIME TBA</span></label>
              <label><span><FaCoins /> Match FM COINS</span><input type="number" min="0" step="1" name="matchTokens" value={formData.matchTokens} onChange={handleChange} placeholder="Free" /></label>
              <label><span><FaTrophy /> Pot</span><input type="number" name="pot" value={formData.pot} onChange={handleChange} /></label>
            </div>
          </section>
        )}

        <section className="admin-edit-form-section">
          <header><span><FaUsers /></span><div><small>Fighter library artwork</small><h4>Linked fighter images</h4><p>Fighter images are now reused from the Combat Fighter Library. Update fighter photos there instead of uploading one-off images per fight.</p></div></header>
          <div className="admin-edit-media-grid">
            <article className="admin-edit-upload-card is-red admin-edit-linked-fighter-card">
              <span>Fighter A image</span>
              <OptimizedImage src={fighterAPreview} fallbackSrc={FALLBACK_A} alt={formData.matchFighterA || 'Fighter A'} width={160} height={160} sizes="160px" />
              <strong>{formData.matchFighterA || 'Red corner'}</strong>
              <small>{formData.fighterAId ? 'Linked to fighter library' : 'Legacy fallback image shown'}</small>
            </article>
            <article className="admin-edit-upload-card is-blue admin-edit-linked-fighter-card">
              <span>Fighter B image</span>
              <OptimizedImage src={fighterBPreview} fallbackSrc={FALLBACK_B} alt={formData.matchFighterB || 'Fighter B'} width={160} height={160} sizes="160px" />
              <strong>{formData.matchFighterB || 'Blue corner'}</strong>
              <small>{formData.fighterBId ? 'Linked to fighter library' : 'Legacy fallback image shown'}</small>
            </article>
          </div>
        </section>

        {!isShadow && (
          <section className="admin-edit-form-section">
            <header><span><FaImage /></span><div><small>Promotion artwork</small><h4>Fight background</h4><p>Keep the current promotional artwork or choose a replacement file.</p></div></header>
            <label className="admin-edit-promotion-upload">
              <img src={previewSource(formData.promotionBackground, FALLBACK_PROMOTION)} alt="Promotion background" />
              <div><strong><FaImage /> Choose promotion background</strong><small>The selected file will be submitted through the original edit-match request.</small></div>
              <input type="file" name="promotionBackground" onChange={handleChange} />
            </label>
          </section>
        )}

        <section className="admin-edit-form-section admin-edit-shadow-section">
          <header><span><FaFistRaised /></span><div><small>Template distribution</small><h4>Shadow template setting</h4><p>Preserves the existing add-to-shadow toggle and follow-up request behavior.</p></div></header>
          <label className="admin-edit-toggle-row" htmlFor="addToShadowTemplates">
            <div><strong>In shadow templates?</strong><small>{formData.addToShadowTemplates ? 'This fight is marked for the shadow template library.' : 'This fight is not currently marked for shadow distribution.'}</small></div>
            <span className={`admin-edit-toggle ${formData.addToShadowTemplates ? 'is-active' : ''}`}>
              <input type="checkbox" id="addToShadowTemplates" checked={formData.addToShadowTemplates} onChange={() => setFormData((current) => ({ ...current, addToShadowTemplates: !current.addToShadowTemplates }))} />
              <i><FaCheck /></i>
            </span>
          </label>
        </section>

        <footer className="admin-edit-form-actions">
          <div><small>Match ID</small><strong>{matchId}</strong></div>
          <button type="submit" className="admin-primary-action"><FaSave /> {buttonText}</button>
        </footer>
      </form>
    </div>
  );
};

export default EditMatch;
