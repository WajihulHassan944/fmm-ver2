import { useEffect, useReducer, useState } from 'react';
import Head from 'next/head';
import {
  fighters, initialPreview, previewStandings, updatePreview,
} from '@/Components/Fights/prizePoolPreview.mjs';
import styles from '@/Components/Fights/PrizePoolPreview.module.css';

const storageKey = 'fmm-prize-pool-preview-v1';

function Standing({ title, entries }) {
  return (
    <section>
      <h2>{title}</h2>
      {entries.length ? (
        <ul>{entries.map(({ name, pick }) => <li key={name}>{name} · {pick}</li>)}</ul>
      ) : <p>No entries yet.</p>}
    </section>
  );
}

export default function PrizePoolPreview() {
  const [state, dispatch] = useReducer((current, action) => (
    action.type === 'restore' ? action.state : updatePreview(current, action)
  ), initialPreview);
  const [ready, setReady] = useState(false);
  const [draft, setDraft] = useState('');
  const standings = previewStandings(state);

  useEffect(() => {
    try {
      const saved = window.sessionStorage.getItem(storageKey);
      if (saved) dispatch({ type: 'restore', state: JSON.parse(saved) });
    } catch {
      // The preview also works for the current page without browser storage.
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try { window.sessionStorage.setItem(storageKey, JSON.stringify(state)); }
    catch { /* Keep the current page usable. */ }
  }, [ready, state]);

  return (
    <main className={styles.preview}>
      <Head>
        <title>Prize pool preview | FANTASY MMADNESS</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <header>
        <p className={styles.brand}>FANTASY MMADNESS</p>
        <h1>Red Corner vs Blue Corner</h1>
        <p>Test fight · Simulated checkout</p>
      </header>

      {ready && <>
        <div className={styles.grid}>
          <section className={styles.panel} aria-label="Fight entry">
            <p className={styles.badge}>Play Free</p>
            <h2>Pick the winner</h2>
            {state.pick ? <p role="status">Saved pick · <strong>{state.pick}</strong></p> : (
              <form onSubmit={(event) => {
                event.preventDefault();
                dispatch({ type: 'save-pick', pick: draft });
              }}>
                <fieldset>
                  <legend>Choose a fighter</legend>
                  {fighters.map((fighter) => (
                    <label key={fighter}>
                      <input type="radio" name="fighter" value={fighter}
                        checked={draft === fighter} onChange={() => setDraft(fighter)} />
                      {fighter}
                    </label>
                  ))}
                </fieldset>
                <button type="submit" disabled={!draft}>Submit free pick</button>
              </form>
            )}

            {state.prizePoolOpen && state.pick && (
              <div className={styles.offer}>
                <h2>$5 prize pool entry is open</h2>
                <p role="status">
                  {state.paid ? 'Test payment confirmed. Your saved pick is entered in the prize pool.'
                    : state.choice === 'free' ? 'You’re still playing free. Your pick is saved.'
                      : 'Keep your saved pick and choose how you want to play.'}
                </p>
                {!state.paid && state.checkout !== 'pending' && (
                  <div className={styles.actions}>
                    <button type="button" className={styles.secondary} onClick={() => dispatch({ type: 'stay-free' })}>Stay Free</button>
                    <button type="button" onClick={() => dispatch({ type: 'start-checkout' })}>Enter the $5 Prize Pool</button>
                  </div>
                )}
                {state.checkout === 'declined' && <p role="alert">Test payment declined. Your free entry is still saved.</p>}
                {state.checkout === 'pending' && (
                  <section aria-label="Test checkout">
                    <h3>Test checkout · $5.00</h3>
                    <div className={styles.actions}>
                      <button type="button" onClick={() => dispatch({ type: 'approve-payment' })}>Approve test payment</button>
                      <button type="button" className={styles.secondary} onClick={() => dispatch({ type: 'decline-payment' })}>Decline test payment</button>
                      <button type="button" className={styles.secondary} onClick={() => dispatch({ type: 'cancel-checkout' })}>Cancel</button>
                    </div>
                  </section>
                )}
              </div>
            )}
          </section>

          <aside className={styles.panel} aria-label="Owner preview controls">
            <h2>Owner controls</h2>
            <p>Prize pool entry · {state.prizePoolOpen ? 'Open' : 'Closed'}</p>
            <div className={styles.actions}>
              <button type="button" disabled={state.prizePoolOpen}
                onClick={() => dispatch({ type: 'open-prize-pool' })}>Open $5 prize pool</button>
              <button type="button" className={styles.secondary} onClick={() => {
                setDraft('');
                dispatch({ type: 'reset' });
              }}>Reset preview</button>
            </div>
          </aside>
        </div>
        <div className={styles.standings}>
          <Standing title="Free standings" entries={standings.free} />
          <Standing title="Prize pool standings" entries={standings.paid} />
        </div>
      </>}
    </main>
  );
}

export function getServerSideProps({ res }) {
  if (process.env.VERCEL_ENV === 'production') return { notFound: true };
  res.setHeader('Cache-Control', 'no-store');
  return { props: {} };
}
