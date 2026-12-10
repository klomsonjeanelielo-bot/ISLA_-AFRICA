/**
 * ISL Africa : script du site
 * Menu mobile, année, animations et formulaire de contact via WhatsApp.
 * Aucun envoi PHP, SMTP ou e-mail n'est effectué par le formulaire.
 */
document.addEventListener('DOMContentLoaded', function () {
  'use strict';

  /* Menu mobile */
  var burger = document.querySelector('.burger');
  var menu = document.getElementById('menu');

  function fermerMenu(rendreLeFocus) {
    if (!menu || !burger) return;
    menu.classList.remove('ouvert');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Ouvrir le menu');
    if (rendreLeFocus) burger.focus();
  }

  if (burger && menu) {
    burger.addEventListener('click', function () {
      var ouvert = menu.classList.toggle('ouvert');
      burger.setAttribute('aria-expanded', ouvert ? 'true' : 'false');
      burger.setAttribute('aria-label', ouvert ? 'Fermer le menu' : 'Ouvrir le menu');
    });
    menu.querySelectorAll('a').forEach(function (lien) {
      lien.addEventListener('click', function () { fermerMenu(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('ouvert')) fermerMenu(true);
    });
    document.addEventListener('click', function (e) {
      if (menu.classList.contains('ouvert') && !menu.contains(e.target) && !burger.contains(e.target)) {
        fermerMenu(false);
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 768) fermerMenu(false);
    });
  }

  /* Année automatique */
  document.querySelectorAll('.annee').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* Apparition douce */
  var animes = document.querySelectorAll('.anim');
  var reduire = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (animes.length) {
    if ('IntersectionObserver' in window && !reduire) {
      var observateur = new IntersectionObserver(function (entrees) {
        entrees.forEach(function (entree) {
          if (entree.isIntersecting) {
            entree.target.classList.add('visible');
            observateur.unobserve(entree.target);
          }
        });
      }, { threshold: 0.12 });
      animes.forEach(function (el) { observateur.observe(el); });
    } else {
      animes.forEach(function (el) { el.classList.add('visible'); });
    }
  }

  /* Formulaire : préparation d'un message WhatsApp */
  var formulaire = document.getElementById('formulaire-contact');
  if (!formulaire) return;

  var avisSansJs = document.getElementById('avis-sans-js');
  if (avisSansJs) avisSansJs.hidden = true;

  var bouton = document.getElementById('bouton-envoyer');
  var resultat = document.getElementById('resultat-formulaire');
  var TELEPHONE_WHATSAPP = '2250708556797';

  function afficher(type, texte) {
    if (!resultat) return;
    resultat.className = 'resultat' + (type ? ' ' + type : '');
    resultat.textContent = texte;
  }

  function effacerErreurs() {
    formulaire.querySelectorAll('[data-erreur]').forEach(function (el) { el.textContent = ''; });
    formulaire.querySelectorAll('.invalide').forEach(function (el) {
      el.classList.remove('invalide');
      el.removeAttribute('aria-invalid');
    });
  }

  function verifier() {
    var erreurs = {};
    var f = formulaire.elements;
    if (f.nom_prenom.value.trim().length < 2) erreurs.nom_prenom = 'Veuillez saisir votre nom complet.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.value.trim())) erreurs.email = 'Veuillez saisir une adresse e-mail valide.';
    if (!/^[0-9+\s().-]{8,20}$/.test(f.telephone.value.trim()) || (f.telephone.value.match(/\d/g) || []).length < 8) {
      erreurs.telephone = 'Veuillez saisir un numéro de téléphone valide.';
    }
    if (f.objet.value.trim().length < 3) erreurs.objet = 'Veuillez saisir l’objet de votre message.';
    if (f.message.value.trim().length < 10) erreurs.message = 'Votre message doit contenir au moins 10 caractères.';
    return erreurs;
  }

  function afficherErreurs(erreurs) {
    var premier = null;
    Object.keys(erreurs).forEach(function (champ) {
      var zone = formulaire.querySelector('[data-erreur="' + champ + '"]');
      var saisie = formulaire.elements[champ];
      if (zone) zone.textContent = erreurs[champ];
      if (saisie) {
        saisie.classList.add('invalide');
        saisie.setAttribute('aria-invalid', 'true');
        if (!premier) premier = saisie;
      }
    });
    if (premier) premier.focus();
  }

  /* Préremplissage de l'objet depuis les liens « demander des informations » */
  var objetUrl = new URLSearchParams(window.location.search).get('objet');
  if (objetUrl) formulaire.elements.objet.value = objetUrl.slice(0, 150);

  formulaire.addEventListener('submit', function (evenement) {
    evenement.preventDefault();
    effacerErreurs();
    afficher('', '');

    var erreurs = verifier();
    if (Object.keys(erreurs).length) {
      afficherErreurs(erreurs);
      afficher('echec', 'Veuillez corriger les champs indiqués.');
      return;
    }

    var f = formulaire.elements;
    var texte = [
      'Bonjour ISL Africa,',
      '',
      'Je souhaite vous contacter concernant vos services.',
      '',
      'INFORMATIONS DU CLIENT',
      'Nom complet : ' + f.nom_prenom.value.trim(),
      'Adresse e-mail : ' + f.email.value.trim(),
      'Téléphone : ' + f.telephone.value.trim(),
      'Objet : ' + f.objet.value.trim(),
      '',
      'MESSAGE :',
      f.message.value.trim(),
      '',
      'Merci pour votre disponibilité.',
      'Cordialement.'
    ].join('\n');

    var url = 'https://wa.me/' + TELEPHONE_WHATSAPP + '?text=' + encodeURIComponent(texte);

    /* Ouvrir dans un nouvel onglet directement depuis le clic utilisateur.
       Si le navigateur bloque la fenêtre, utiliser l'onglet courant en secours. */
    var fenetre = window.open(url, '_blank');
    if (fenetre) {
      try { fenetre.opener = null; } catch (e) { /* aucune action nécessaire */ }
      afficher('succes', 'Votre message est prêt dans WhatsApp. Vérifiez-le puis appuyez sur « Envoyer ».');
    } else {
      window.location.href = url;
    }
  });
});
