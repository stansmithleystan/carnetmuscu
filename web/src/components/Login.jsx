import { useState } from 'react';
import {
  signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail,
} from 'firebase/auth';
import { COLORS } from '@shared/data.js';
import { messageErreur } from '@shared/authMessages.js';
import { passwordError, PASSWORD_HINT, LOGIN_WEAK } from '@shared/passwordRules.js';
import { markPasswordOk } from '../passwordFlag';
import PasswordChecklist from './PasswordChecklist';
import { auth } from '../firebase';
import { Enter, Plate3D, Press } from './ui';

// Page d'identification : connexion, création de compte (avec mail de confirmation), mot de passe oublié
export default function Login({ onBack, notice }) {
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState(notice || '');
  const signup = mode === 'signup';

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    if (signup && passwordError(password)) {
      setError(passwordError(password));
      return;
    }
    if (signup && password !== confirm) {
      setError('Les deux mots de passe ne correspondent pas.');
      return;
    }
    // compte créé avant les règles actuelles : il doit choisir un nouveau mot de passe
    if (!signup && password && passwordError(password)) {
      setError(LOGIN_WEAK);
      return;
    }
    setBusy(true);
    try {
      if (email.trim() && password) await markPasswordOk(email);
      if (signup) {
        // le mail de confirmation part depuis l'écran suivant (VerifyEmail)
        await createUserWithEmailAndPassword(auth, email.trim(), password);
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      }
    } catch (err) {
      setError(messageErreur(err.code));
    } finally {
      setBusy(false);
    }
  };

  const reset = async () => {
    setError('');
    setInfo('');
    if (!email.trim()) {
      setError('Entre ton e-mail ci-dessus, puis touche à nouveau « Mot de passe oublié ».');
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setInfo('Mail de réinitialisation envoyé. Pense à vérifier tes spams.');
    } catch (err) {
      setError(messageErreur(err.code));
    }
  };

  const switchMode = () => { setMode(signup ? 'login' : 'signup'); setError(''); setInfo(''); };

  return (
    <main className="auth">
      <Plate3D size={190} color={COLORS.red} duration={10} float={10} style={{ right: -70, top: 80, opacity: 0.45 }} />
      <Press className="auth-back" onClick={onBack}>‹ Retour</Press>

      <Enter key={mode}>
        <div className="auth-kicker">{signup ? 'Nouveau compte' : 'Bon retour'}</div>
        <h1 className="auth-title">{signup ? <>Créer un<br />compte</> : 'Connexion'}</h1>
        <p className="auth-sub">
          {signup
            ? 'Ton carnet sera enregistré en ligne et retrouvé sur tous tes appareils. Un mail de confirmation te sera envoyé.'
            : 'Identifie-toi pour retrouver ton carnet.'}
        </p>
      </Enter>

      <Enter delay={120}>
        <form onSubmit={submit} className="auth-form">
          <label className="auth-field">
            <span>E-mail</span>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="toi@exemple.fr" required />
          </label>
          <label className="auth-field">
            <span>Mot de passe</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={signup ? 'new-password' : 'current-password'}
              placeholder={signup ? PASSWORD_HINT : ''}
              required
            />
          </label>
          {signup && <PasswordChecklist password={password} />}
          {signup && (
            <label className="auth-field">
              <span>Confirme le mot de passe</span>
              <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" required />
            </label>
          )}

          {error ? <p className="auth-msg err" role="alert">{error}</p> : null}
          {info ? <p className="auth-msg ok" role="status">{info}</p> : null}

          <button type="submit" className="cta auth-cta" disabled={busy}>
            {busy ? <span className="spinner" /> : signup ? 'Créer mon compte' : 'Se connecter'}
          </button>
        </form>

        {!signup && <button type="button" className="auth-link" onClick={reset}>Mot de passe oublié ?</button>}
        <div className="auth-sep" />
        <Press className="auth-alt" onClick={switchMode}>{signup ? "J'ai déjà un compte" : 'Créer un compte'}</Press>
      </Enter>
    </main>
  );
}
