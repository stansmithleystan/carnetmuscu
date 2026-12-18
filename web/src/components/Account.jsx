import { useEffect, useState } from 'react';
import {
  EmailAuthProvider, reauthenticateWithCredential, updatePassword, sendPasswordResetEmail,
} from 'firebase/auth';
import { messageChangement, messageErreur } from '@shared/authMessages.js';
import { auth } from '../firebase';
import { Enter, Press } from './ui';
import { passwordError, PASSWORD_HINT } from '@shared/passwordRules.js';
import PasswordChecklist from './PasswordChecklist';
import { markPasswordOk } from '../passwordFlag';

// Mon compte : e-mail, changement de mot de passe, déconnexion (s'ouvre par-dessus le carnet)
export default function Account({ onClose, onLogout }) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const user = auth.currentUser;

  // le carnet derrière ne défile pas ; Échap ferme
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); };
  }, [onClose]);

  const change = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    if (passwordError(next)) { setError(passwordError(next)); return; }
    if (next !== confirm) { setError('Les deux nouveaux mots de passe ne correspondent pas.'); return; }
    if (next === current) { setError("Le nouveau mot de passe doit être différent de l'actuel."); return; }
    setBusy(true);
    try {
      // Firebase demande de confirmer le mot de passe actuel avant de le changer
      await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, current));
      await updatePassword(user, next);
      markPasswordOk(user.email);
      setCurrent(''); setNext(''); setConfirm('');
      setInfo('✓ Mot de passe changé. Utilise-le à ta prochaine connexion.');
    } catch (err) {
      setError(messageChangement(err.code));
    } finally {
      setBusy(false);
    }
  };

  const forgot = async () => {
    setError('');
    setInfo('');
    try {
      await sendPasswordResetEmail(auth, user.email);
      setInfo('Mail de réinitialisation envoyé. Pense à vérifier tes spams.');
    } catch (err) {
      setError(messageErreur(err.code));
    }
  };

  return (
    <div className="account" role="dialog" aria-modal="true" aria-label="Mon compte">
      <main className="auth">
        <Press className="auth-back" onClick={onClose}>‹ Retour au carnet</Press>

        <Enter>
          <div className="auth-kicker">Mon compte</div>
          <div className="account-email">{user?.email}</div>

          <h2 className="account-h2">Changer le mot de passe</h2>
          <form onSubmit={change} className="auth-form">
            {/* champ caché : aide le gestionnaire de mots de passe à savoir de quel compte il s'agit */}
            <input type="email" value={user?.email || ''} autoComplete="username" readOnly hidden />
            <label className="auth-field">
              <span>Mot de passe actuel</span>
              <input type="password" value={current} onChange={(e) => setCurrent(e.target.value)} autoComplete="current-password" required />
            </label>
            <label className="auth-field">
              <span>Nouveau mot de passe</span>
              <input type="password" value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" placeholder={PASSWORD_HINT} required />
            </label>
            <PasswordChecklist password={next} />
            <label className="auth-field">
              <span>Confirme le nouveau</span>
              <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" required />
            </label>

            {error ? <p className="auth-msg err" role="alert">{error}</p> : null}
            {info ? <p className="auth-msg ok" role="status">{info}</p> : null}

            <button type="submit" className="cta auth-cta" disabled={busy}>
              {busy ? <span className="spinner" /> : 'Changer le mot de passe'}
            </button>
          </form>

          <button type="button" className="auth-link" onClick={forgot}>Mot de passe actuel oublié ?</button>
          <div className="auth-sep" />
          <Press className="auth-alt" onClick={() => { onClose(); onLogout(); }}>⏻ Se déconnecter</Press>
        </Enter>
      </main>
    </div>
  );
}
