(function(){
  "use strict";
  var config = window.siteConfig || {};

  /* menu op kleine schermen */
  var knop = document.querySelector(".menu-knop");
  var menu = document.getElementById("menu");
  if (knop && menu) {
    var zet = function(open){
      menu.classList.toggle("open", open);
      knop.setAttribute("aria-expanded", String(open));
    };
    knop.addEventListener("click", function(){ zet(!menu.classList.contains("open")); });
    menu.addEventListener("click", function(e){ if (e.target.closest("a")) zet(false); });
    document.addEventListener("keydown", function(e){
      if (e.key === "Escape" && menu.classList.contains("open")) { zet(false); knop.focus(); }
    });
  }

  /* het menu-item van de sectie in beeld licht op. De browser meldt zelf welke sectie de lijn op 40% van het scherm raakt. */
  if (menu && window.IntersectionObserver) {
    var links = Array.prototype.slice.call(menu.querySelectorAll('a[href^="#"]'));
    var geraakt = {};
    var kijker = new IntersectionObserver(function(meldingen){
      meldingen.forEach(function(m){ geraakt[m.target.id] = m.isIntersecting; });
      /* op de grens raakt de lijn even twee secties: dan telt alleen de onderste */
      var actief = links.filter(function(a){ return geraakt[a.hash.slice(1)]; }).pop();
      links.forEach(function(a){
        if (a === actief) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
      });
    }, { rootMargin: "-40% 0px -59.9% 0px" });
    links.forEach(function(a){
      var sectie = document.getElementById(a.hash.slice(1));
      if (sectie) kijker.observe(sectie);
    });
  }

  /* download- of koopknop per editie, alleen als er een url in config.js staat */
  document.querySelectorAll("[data-editie]").forEach(function(plek){
    var editie = (config.edities || {})[plek.dataset.editie];
    if (!editie || !editie.url || /^\s*(javascript|data):/i.test(editie.url)) return;
    var link = document.createElement("a");
    link.className = "btn btn-pine";
    link.href = editie.url;
    link.textContent = editie.tekst;
    plek.insertBefore(link, plek.querySelector(".editie-uitleg"));   /* zonder uitleg komt de knop achteraan */
    plek.hidden = false;
  });

  /* formulier voor feedback of contact, alleen als het endpoint ervan in config.js staat */
  var form = document.getElementById("formulier");
  var endpoint = form && (config.formspree || {})[form.dataset.formulier];
  if (!/^https:\/\/formspree\.io\/f\/\w+$/.test(endpoint || "")) return;

  var isFeedback = form.dataset.formulier === "feedback";
  var email = form.elements.email;
  var bericht = isFeedback ? form.elements.feedback : form.elements.bericht;
  var updates = form.elements.updates;   /* alleen bij contact */
  var status = document.getElementById("formulier-status");
  var verstuur = form.querySelector("button[type=submit]");
  var popup = document.getElementById("verstuurd");

  form.action = endpoint;
  form.hidden = false;

  var meld = function(tekst, soort){
    status.textContent = tekst;
    status.className = "status " + soort;
    status.hidden = false;
  };
  var fout = function(veld, tekst){
    veld.setAttribute("aria-invalid", "true");
    meld(tekst, "fout");
    veld.focus();
  };

  form.addEventListener("submit", function(e){
    e.preventDefault();
    [email, bericht].forEach(function(v){ v.removeAttribute("aria-invalid"); });
    if (isFeedback && !bericht.value.trim()) return fout(bericht, "Vul je feedback in.");
    /* bij feedback is het e-mailadres niet verplicht, maar als het is ingevuld moet het kloppen */
    if ((!isFeedback && !email.value.trim()) || !email.checkValidity()) return fout(email, "Vul een geldig e-mailadres in.");
    if (!isFeedback && !bericht.value.trim() && !updates.checked) return fout(bericht, "Schrijf een bericht of vink aan dat je op de hoogte wilt blijven.");

    var gegevens = new FormData(form);
    if (!email.value.trim()) gegevens.delete("email");
    var gelukt = isFeedback ? "Bedankt, je feedback is verstuurd."
      : !updates.checked ? "Bedankt, je bericht is verstuurd."
      : !bericht.value.trim() ? "Bedankt, je aanmelding is verstuurd."
      : "Bedankt, je bericht en aanmelding zijn verstuurd.";
    verstuur.disabled = true;
    meld("Bezig met versturen.", "bezig");
    fetch(form.action, { method: "POST", body: gegevens, headers: { Accept: "application/json" } })
      .then(function(r){
        if (!r.ok) throw new Error(String(r.status));
        form.reset();
        meld(gelukt, "goed");
        return true;
      })
      .catch(function(){
        meld("Versturen is niet gelukt. Probeer het later opnieuw.", "fout");
      })
      .then(function(isVerstuurd){
        verstuur.disabled = false;
        /* de uitgeschakelde knop verliest de focus: geef die terug voor toetsenbord en schermlezer */
        if (document.activeElement === document.body) verstuur.focus({ preventScroll: true });
        /* pas na bevestiging van Formspree; oude browsers zonder dialog tonen alleen de melding bij het formulier */
        if (isVerstuurd && popup.showModal) {
          document.getElementById("verstuurd-tekst").textContent = gelukt;
          popup.showModal();
        }
      });
  });
})();
