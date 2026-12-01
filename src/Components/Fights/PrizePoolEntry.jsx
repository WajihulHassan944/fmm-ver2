import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FMContestValue } from '@/Components/Common/FMCoin';
import { buildPublicApiUrl } from '@/Utils/publicApi';

const authHeaders = () => ({ Authorization: `Bearer ${localStorage.getItem('authToken') || ''}` });

async function request(path, body) {
  const result = await fetch(buildPublicApiUrl(path), {
    cache: 'no-store',
    headers: { ...authHeaders(), ...(body ? { 'Content-Type': 'application/json' } : {}) },
    ...(body ? { method: 'POST', body: JSON.stringify(body) } : {}),
  });
  const data = await result.json().catch(() => ({}));
  if (!result.ok) throw Object.assign(new Error(data.message || 'Prize-pool entry is temporarily unavailable.'), { code: data.code || data.reason });
  return data;
}

export default function PrizePoolEntry({ matchId, onEntered, referralAffiliateId }) {
  const path = `/api/fights/${encodeURIComponent(matchId)}/prize-pool-entry`;
  const [offer, setOffer] = useState(null);
  const [stayedFree, setStayedFree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    const refresh = () => request(path)
      .then((data) => { if (active) setOffer(data); })
      .catch(() => {});
    refresh();
    window.addEventListener('focus', refresh);
    return () => {
      active = false;
      window.removeEventListener('focus', refresh);
    };
  }, [path]);

  const enter = async () => {
    setBusy(true);
    setError(null);
    try {
      await request(path, { fee: offer.fee, referralAffiliateId });
      setOffer((current) => ({ ...current, entered: true }));
      onEntered();
    } catch (failure) {
      setError(failure);
      if (['PRIZE_POOL_FEE_CHANGED', 'PRIZE_POOL_CLOSED', 'FIGHT_LOCKED'].includes(failure.code)) {
        setOffer(await request(path).catch(() => offer));
      }
    } finally {
      setBusy(false);
    }
  };

  if (!offer?.open && !offer?.entered && !error) return null;
  const verify = ['STATE_UNVERIFIED', 'AGE_UNVERIFIED'].includes(error?.code);
  const returnTo = `/fight/${encodeURIComponent(matchId)}`;
  return (
    <div className="public-fight-submitted-note">
      {offer?.entered ? <p role="status">Your saved scorecard is entered in the prize pool.</p> : <>
        {offer?.open && <>
          <p>{stayedFree ? 'Your scorecard is still in free play.' : 'Prize-pool entry is open. Use the scorecard you already submitted.'}</p>
          <FMContestValue amount={offer.fee} />
          <div className="public-fight-detail-actions">
            {!stayedFree && <button type="button" className="theme-btn theme-btn-secondary" disabled={busy} onClick={() => {
              setStayedFree(true);
              setError(null);
            }}>Stay Free</button>}
            <button type="button" className="theme-btn theme-btn-primary" disabled={busy} onClick={enter}>
              {busy ? 'Entering…' : 'Enter Prize Pool'}
            </button>
          </div>
        </>}
        {error && <p role="alert">{error.message}</p>}
        {offer?.open && error?.code === 'INSUFFICIENT_FUNDS' && (
          <Link href={`/checkout?product=fm-coins&returnTo=${encodeURIComponent(returnTo)}`}>Add FM COINS</Link>
        )}
        {offer?.open && verify && (
          <form onSubmit={async (event) => {
            event.preventDefault();
            const fields = new FormData(event.currentTarget);
            setBusy(true);
            try {
              const data = await request('/api/users/me/eligibility', Object.fromEntries(fields));
              setError(data.eligible ? null : { ...data, code: data.reason });
            } catch (failure) {
              setError(failure);
            } finally {
              setBusy(false);
            }
          }}>
            <label>State of residence <input name="residenceState" required pattern="[A-Za-z]{2}" maxLength={2} /></label>
            {error.code === 'AGE_UNVERIFIED' && <label>Date of birth <input name="dateOfBirth" type="date" required /></label>}
            <button type="submit" className="theme-btn theme-btn-secondary" disabled={busy}>Verify eligibility</button>
          </form>
        )}
      </>}
    </div>
  );
}
