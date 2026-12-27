/* Compléments pour les navigateurs de 2021 et 2022, encore courants sur d'anciennes tablettes. Sans effet sur un navigateur récent. */
(function () {
  function ajouter(o, nom, f) { if (!o[nom]) Object.defineProperty(o, nom, { value: f, writable: true, configurable: true }); }
  ajouter(Array.prototype, 'at', function (i) { return this[i < 0 ? this.length + i : i]; });
  ajouter(Array.prototype, 'findLast', function (f) { for (var i = this.length - 1; i >= 0; i--) if (f(this[i], i, this)) return this[i]; });
  /* Trop ancien : le dire plutôt que de laisser une page vide */
  window.addEventListener('load', function () {
    if (!window.suivreJeu) document.body.insertAdjacentHTML('afterbegin', '<p style="padding:20px;font-size:20px">Ce navigateur est trop ancien. Installez une version plus r\u00e9cente de Chrome ou de Firefox sur cet appareil.<br>This browser is too old. Install a newer version of Chrome or Firefox on this device.</p>');
  });
})();
