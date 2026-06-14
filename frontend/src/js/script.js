/* =============================================
   script.js — Connexion / Inscription
   ============================================= */

console.log("script chargé");

// ---- Éléments DOM ----
const slider        = document.getElementById('slider');
const toggleBtn     = document.getElementById('toggle-btn');
const sideTitle     = document.getElementById('side-title');
const sideDesc      = document.getElementById('side-desc');
const panelLeft     = document.getElementById('panel-left');

const formLogin     = document.getElementById('form-login');
const formRegister  = document.getElementById('form-register');

const modalOverlay  = document.getElementById('modal-overlay');
const btnForgot     = document.getElementById('btn-forgot');
const modalClose    = document.getElementById('modal-close');
const btnReset      = document.getElementById('btn-reset');

// ---- État ----
let isLogin = true;

// =============================================
// BASCULE CONNEXION ↔ INSCRIPTION
// =============================================
toggleBtn.addEventListener('click', () => {
  isLogin = !isLogin;

  if (isLogin) {
    slider.style.transform = 'translateX(0)';
    sideTitle.textContent  = 'Bienvenue !';
    sideDesc.textContent   = 'Pas encore de compte ? Rejoignez-nous et accédez à tous nos services en quelques secondes.';
    toggleBtn.textContent  = "S'inscrire";
  } else {
    slider.style.transform = 'translateX(-50%)';
    sideTitle.textContent  = 'Déjà un compte ?';
    sideDesc.textContent   = 'Reconnectez-vous pour retrouver votre espace personnel et vos données.';
    toggleBtn.textContent  = 'Se connecter';
  }
});

// =============================================
// AFFICHER / MASQUER MOT DE PASSE (œil)
// =============================================
document.querySelectorAll('.eye-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const input = document.getElementById(btn.dataset.target);
    if (!input) return;
    const isHidden = input.type === 'password';
    input.type = isHidden ? 'text' : 'password';
    btn.style.color = isHidden ? '#8b6fcf' : '';
  });
});

// =============================================
// BARRE DE FORCE DU MOT DE PASSE
// =============================================
const mdpRegister  = document.getElementById('mdp-register');
const strengthFill = document.getElementById('strength-fill');

function evalStrength(pwd) {
  let score = 0;
  if (pwd.length >= 8)  score++;
  if (pwd.length >= 12) score++;
  if (/[A-Z]/.test(pwd)) score++;
  if (/[0-9]/.test(pwd)) score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;
  return score;
}

mdpRegister && mdpRegister.addEventListener('input', () => {
  const score = evalStrength(mdpRegister.value);
  const colors = ['', '#e74c3c', '#e67e22', '#f1c40f', '#2ecc71', '#27ae60'];
  const widths  = ['0%', '20%', '40%', '65%', '85%', '100%'];
  strengthFill.style.width      = widths[score]  || '0%';
  strengthFill.style.background = colors[score] || 'transparent';
});

// =============================================
// VALIDATION + APPEL API — CONNEXION
// =============================================

// Crée dynamiquement un message pour le formulaire de connexion
let messageLogin = document.getElementById('message-login');
if (!messageLogin) {
  messageLogin = document.createElement('p');
  messageLogin.id = 'message-login';
  formLogin && formLogin.parentElement?.appendChild(messageLogin);
}

formLogin && formLogin.addEventListener('submit', async (e) => {
  e.preventDefault();
  let valid = true;

  const email = document.getElementById('email-login');
  const mdp   = document.getElementById('mdp-login');

  clearError('err-email-login');
  clearError('err-mdp-login');
  messageLogin.textContent = '';

  if (!isValidEmail(email.value)) {
    showError('err-email-login', 'Veuillez entrer un e-mail valide.');
    valid = false;
  }
  if (mdp.value.length < 6) {
    showError('err-mdp-login', 'Le mot de passe doit contenir au moins 6 caractères.');
    valid = false;
  }

  if (valid) {
    const btn = formLogin.querySelector('.btn-submit');
    btn.textContent = 'Connexion en cours…';
    btn.disabled = true;

    try {
      const res = await fetch('/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.value, password: mdp.value })
      });

      const data = await res.json();

      if (res.ok) {
        messageLogin.textContent = `Connexion réussie ! Bienvenue ${data.nom}`;
        messageLogin.style.color = 'green';
        showToast('Connexion réussie ! 🎉');
        window.location.href = 'main.html';
      } else {
        messageLogin.textContent = data.message || 'Erreur de connexion';
        messageLogin.style.color = 'red';
      }
    } catch (err) {
      messageLogin.textContent = 'Impossible de se connecter au serveur';
      messageLogin.style.color = 'red';
      console.error(err);
    } finally {
      btn.textContent = 'Se connecter';
      btn.disabled = false;
    }
  }
});

// =============================================
// VALIDATION + APPEL API — INSCRIPTION
// =============================================

// Crée dynamiquement un message pour le formulaire d'inscription
let messageRegister = document.getElementById('message-register');
if (!messageRegister) {
  messageRegister = document.createElement('p');
  messageRegister.id = 'message-register';
  formRegister && formRegister.parentElement?.appendChild(messageRegister);
}

formRegister && formRegister.addEventListener('submit', async (e) => {
  e.preventDefault();
  let valid = true;

  const prenom   = document.getElementById('prenom');
  const nom      = document.getElementById('nom');
  const email    = document.getElementById('email-register');
  const mdp      = document.getElementById('mdp-register');
  const confirm  = document.getElementById('mdp-confirm');
  const cgu      = document.getElementById('cgu');

  ['err-prenom','err-nom','err-email-register','err-mdp-register','err-mdp-confirm','err-cgu'].forEach(clearError);
  messageRegister.textContent = '';

  if (prenom.value.trim().length < 2) {
    showError('err-prenom', 'Prénom requis.'); valid = false;
  }
  if (nom.value.trim().length < 2) {
    showError('err-nom', 'Nom requis.'); valid = false;
  }
  if (!isValidEmail(email.value)) {
    showError('err-email-register', 'E-mail invalide.'); valid = false;
  }
  if (mdp.value.length < 8) {
    showError('err-mdp-register', 'Minimum 8 caractères.'); valid = false;
  }
  if (confirm.value !== mdp.value) {
    showError('err-mdp-confirm', 'Les mots de passe ne correspondent pas.'); valid = false;
  }
  if (!cgu.checked) {
    showError('err-cgu', "Veuillez accepter les conditions d'utilisation."); valid = false;
  }

  if (valid) {
    const btn = formRegister.querySelector('.btn-submit');
    btn.textContent = 'Création en cours…';
    btn.disabled = true;

    try {

      /*Fonction de vérification du coter serveur 
      const checkRes = await fetch('/verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });
      //renvoie de la valeur de verification
      const checkData = await checkRes.json();

      
       //  Si la vérification échoue, on arrête tout
      if (!checkRes.ok) {
        messageRegister.textContent = checkData.message || 'Vérification échouée.';
        messageRegister.style.color = 'red';
        return; // <-- on ne va pas plus loin
      }*/
      //  ÉTAPE 2 — La vérification est OK, on crée l'utilisateur
      btn.textContent = 'Création en cours…';

      const res = await fetch('/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nom: nom.value.trim(),
          prenom:prenom.value.trim(),
          email: email.value.trim(),
          password: mdp.value
        })
      });

      // Le backend renvoie du texte simple (pas du JSON) pour /register
      const text = await res.text();

      if (res.ok) {
        messageRegister.textContent = 'Compte créé avec succès ! Vous pouvez maintenant vous connecter.';
        messageRegister.style.color = 'green';
        showToast('Compte créé avec succès ! 🎉');
        formRegister.reset();
        if (strengthFill) strengthFill.style.width = '0%';
        // Bascule automatiquement vers le formulaire de connexion après 1,5s
        setTimeout(() => {
          isLogin = false;
          toggleBtn.click();
        }, 1500);
      } else {
        messageRegister.textContent = text || "Erreur lors de la création du compte";
        messageRegister.style.color = 'red';
      }
    } catch (err) {
      messageRegister.textContent = 'Impossible de se connecter, identifiant déjà existant';
      messageRegister.style.color = 'red';
      console.error(err);
    } finally {
      btn.textContent = 'Créer mon compte';
      btn.disabled = false;
    }
  }
});

// =============================================
// MODALE MOT DE PASSE OUBLIÉ
// =============================================
btnForgot && btnForgot.addEventListener('click', () => {
  modalOverlay.classList.add('active');
});
modalClose && modalClose.addEventListener('click', closeModal);
modalOverlay && modalOverlay.addEventListener('click', (e) => {
  if (e.target === modalOverlay) closeModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
});

function closeModal() {
  modalOverlay.classList.remove('active');
}

btnReset && btnReset.addEventListener('click', async () => {
  const emailReset = document.getElementById('email-reset');
  if (!isValidEmail(emailReset.value)) {
    emailReset.style.borderColor = '#d84848';
    return;
  }
  emailReset.style.borderColor = '';
  try {
    const res = await fetch('/reset-password-verfication-mail', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ emailclient: emailReset.value })
    });

    const data = await res.json();

    if (res.ok) {
      closeModal();
      showToast('Lien de réinitialisation envoyé 📩');
    } else {
      showToast(data.message || 'Erreur lors de l\'envoi ');
    }

  } catch (err) {
    showToast('Impossible de contacter le serveur ');
    console.error(err);
  }
});

// =============================================
// UTILITAIRES
// =============================================
function isValidEmail(val) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
}

function showError(id, msg) {
  const el = document.getElementById(id);
  if (el) el.textContent = msg;
}

function clearError(id) {
  const el = document.getElementById(id);
  if (el) el.textContent = '';
}

function showToast(msg) {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  requestAnimationFrame(() => {
    requestAnimationFrame(() => toast.classList.add('visible'));
  });
  setTimeout(() => {
    toast.classList.remove('visible');
  }, 3000);
}