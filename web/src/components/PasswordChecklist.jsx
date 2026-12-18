import { PASSWORD_RULES } from '@shared/passwordRules.js';

// Liste des règles du mot de passe, cochées au fur et à mesure de la saisie
export default function PasswordChecklist({ password }) {
  return (
    <ul className="pw-rules" aria-label="Règles du mot de passe">
      {PASSWORD_RULES.map((r) => {
        const ok = r.test(password);
        return (
          <li key={r.label} className={ok ? 'ok' : ''}>
            <span aria-hidden="true">{ok ? '✓' : '○'}</span>
            {r.label}
            <span className="sr-only">{ok ? ' : respecté' : ' : manquant'}</span>
          </li>
        );
      })}
    </ul>
  );
}
