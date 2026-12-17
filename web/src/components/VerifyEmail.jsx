import { useEffect, useRef, useState } from 'react';
import { sendEmailVerification, signOut } from 'firebase/auth';
import { COLORS } from '@shared/data.js';
import { messageErreur } from '@shared/authMessages.js';
import { SENDER, shouldAutoSend, markSent, heure } from '@shared/verifyQueue.js';
import { auth } from '../firebase';
import { Enter, Plate3D, Press } from './ui';

const RESEND_WAIT = 60; // secondes entre deux envois

// Écran affiché tant que l'adresse e-mail n'est pas confirmée
export default function VerifyEmail({ user, onVerified }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [wait, setWait] = useState(0);
  const [sentAt, setSentAt] = useState(null);
  const done = useRef(false);

  // Recharge le compte ; si l'adresse est confirmée, rafraîchit le jeton (règles Firestore) et ouvre le carnet
  const check = async (manual) => {
    if (manual) { setBusy(true); setError(''); setInfo(''); }
    try {
      await user.reload();
      if (auth.currentUser?.emailVerified && !done.current) {
        done.current = true;
        await auth.currentUser.getIdToken(true);
        onVerified();
      } else if (manual && !auth.currentUser?.emailVerified) {
        setError("Ton adresse n'est pas encore confirmée. Clique sur le lien du mail, puis réessaie.");
      }
    } catch (err) {
      if (manual) setError(messageErreur(err.code));
    } finally {
      if (manual) setBusy(false);
    }
  };

  // Vérifie toutes les 4 s, et dès qu'on revient sur l'onglet après avoir cliqué le lien
  useEffect(() => {
    const poll = setInterval(() => check(false), 4000);
    const tick = setInterval(() => setWait((w) => Math.max(0, w - 1)), 1000);
    const onFocus = () => check(false);
    window.addEventListener('focus', onFocus);
    return () => { clearInterval(poll); clearInterval(tick); window.removeEventListener('focus', onFocus); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Envoie (ou renvoie) le mail et affiche le résultat
  const send = async () => {
    setError('');
    setInfo('');
    markSent(user.uid);
    try {
      await sendEmailVerification(user);
      setSentAt(heure());
      setWait(RESEND_WAIT);
    } catch (err) {
      setError(`Le mail n'a pas pu être envoyé : ${messageErreur(err.code)}`);
      setWait(0);
    }
  };

  // Compte tout juste créé : envoi automatique du mail de confirmation
  useEffect(() => {
    if (shouldAutoSend(user)) send();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <main className="auth verify">
      <div className="verify-art">
        <Plate3D size={160} color={COLORS.blue} duration={9} float={14} style={{ left: 30, top: 0 }} />
        <Plate3D size={104} color={COLORS.yellow} duration={7} float={10} tilt={20} style={{ right: 40, top: 70 }} />
      </div>

      <Enter>
        <div className="auth-kicker">Dernière étape</div>
        <h1 className="auth-title">Vérifie ta<br />boîte mail</h1>
        <p className="auth-sub">
          Confirme ton adresse <b>{user.email}</b> en cliquant sur le lien du mail de confirmation : ton carnet
          s'ouvrira ici automatiquement.
        </p>
        <p className="auth-hint">
          {sentAt ? `✓ Mail envoyé à ${sentAt}. ` : ''}Expéditeur : {SENDER}. Pas reçu ? Regarde dans les spams ou les promotions.
        </p>
      </Enter>

      <Enter delay={150}>
        {error ? <p className="auth-msg err" role="alert">{error}</p> : null}
        {info ? <p className="auth-msg ok" role="status">{info}</p> : null}
        <button type="button" className="cta auth-cta" onClick={() => check(true)} disabled={busy}>
          {busy ? <span className="spinner" /> : "J'ai confirmé mon adresse"}
        </button>
        <Press className="auth-alt" onClick={send} disabled={wait > 0}>
          {wait > 0 ? `Renvoyer le mail (${wait} s)` : sentAt ? 'Renvoyer le mail' : 'Envoyer le mail de confirmation'}
        </Press>
        <button type="button" className="auth-link" onClick={() => signOut(auth)}>Changer d'adresse / se déconnecter</button>
      </Enter>
    </main>
  );
}
