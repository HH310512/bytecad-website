(function(){
  "use strict";
  var config = window.siteConfig || {};
  var taal = document.documentElement.lang === "en" ? "en" : "nl";

  /* teksten die dit script toont, per taal. Een wijziging altijd in beide talen doorvoeren. */
  var tekst = {
    nl: {
      feedbackLeeg:   "Vul je feedback in.",
      emailFout:      "Vul een geldig e-mailadres in.",
      berichtLeeg:    "Schrijf een bericht of vink aan dat je op de hoogte wilt blijven.",
      bezig:          "Bezig met versturen.",
      mislukt:        "Versturen is niet gelukt. Probeer het later opnieuw.",
      dankFeedback:   "Bedankt, je feedback is verstuurd.",
      dankBericht:    "Bedankt, je bericht is verstuurd.",
      dankAanmelding: "Bedankt, je aanmelding is verstuurd.",
      dankBeide:      "Bedankt, je bericht en aanmelding zijn verstuurd."
    },
    en: {
      feedbackLeeg:   "Please enter your feedback.",
      emailFout:      "Please enter a valid email address.",
      berichtLeeg:    "Write a message or tick the box to stay informed.",
      bezig:          "Sending.",
      mislukt:        "Sending failed. Please try again later.",
      dankFeedback:   "Thank you, your feedback has been sent.",
      dankBericht:    "Thank you, your message has been sent.",
      dankAanmelding: "Thank you, you have been signed up.",
      dankBeide:      "Thank you, your message and sign-up have been sent."
    }
  }[taal];

  /* Nederlandse pagina in een browser met een andere voorkeurstaal: wijs op de Engelse versie, zonder automatisch door te sturen */
  var engels = document.querySelector('.taal a[hreflang="en"]');
  var voorkeur = (navigator.languages && navigator.languages[0]) || navigator.language || "nl";
  if (taal === "nl" && engels && !/^nl\b/i.test(voorkeur)) {
    var SLEUTEL = "engelse-melding-gesloten", gesloten = false;
    try { gesloten = localStorage.getItem(SLEUTEL) === "1"; } catch (e) {}
    if (!gesloten) {
      var melding = document.createElement("div");
      melding.className = "taalmelding";
      melding.lang = "en";
      melding.setAttribute("role", "region");
      melding.setAttribute("aria-label", "Language");
      melding.innerHTML = '<div class="wrap"><p>This website is also available in English. <a hreflang="en">View in English</a></p>' +
        '<button type="button" aria-label="Close"></button></div>';
      melding.querySelector("a").href = engels.href;
      melding.querySelector("button").addEventListener("click", function(){
        try { localStorage.setItem(SLEUTEL, "1"); } catch (e) {}
        melding.remove();
        engels.focus({ preventScroll: true });   /* de knop is weg: geef de focus aan de taalknop */
      });
      document.body.insertBefore(melding, document.querySelector(".nav"));
    }
  }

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

  /* knoppen met een adres uit config.js. Zonder adres blijft de knop weg, en een blok zonder knoppen ook. */
  var adressen = (config.links || {})[taal] || {};
  document.querySelectorAll("[data-link]").forEach(function(knop){
    var url = adressen[knop.dataset.link];
    knop.hidden = !url || /^\s*(javascript|data):/i.test(url);
    if (knop.hidden) return;
    knop.href = url;
    var blok = knop.closest("[data-blok]");
    if (blok) blok.hidden = false;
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

  var meld = function(melding, soort){
    status.textContent = melding;
    status.className = "status " + soort;
    status.hidden = false;
  };
  var fout = function(veld, melding){
    veld.setAttribute("aria-invalid", "true");
    meld(melding, "fout");
    veld.focus();
  };

  form.addEventListener("submit", function(e){
    e.preventDefault();
    [email, bericht].forEach(function(v){ v.removeAttribute("aria-invalid"); });
    if (isFeedback && !bericht.value.trim()) return fout(bericht, tekst.feedbackLeeg);
    /* bij feedback is het e-mailadres niet verplicht, maar als het is ingevuld moet het kloppen */
    if ((!isFeedback && !email.value.trim()) || !email.checkValidity()) return fout(email, tekst.emailFout);
    if (!isFeedback && !bericht.value.trim() && !updates.checked) return fout(bericht, tekst.berichtLeeg);

    var gegevens = new FormData(form);
    if (!email.value.trim()) gegevens.delete("email");
    var gelukt = isFeedback ? tekst.dankFeedback
      : !updates.checked ? tekst.dankBericht
      : !bericht.value.trim() ? tekst.dankAanmelding
      : tekst.dankBeide;
    verstuur.disabled = true;
    meld(tekst.bezig, "bezig");
    fetch(form.action, { method: "POST", body: gegevens, headers: { Accept: "application/json" } })
      .then(function(r){
        if (!r.ok) throw new Error(String(r.status));
        form.reset();
        meld(gelukt, "goed");
        return true;
      })
      .catch(function(){
        meld(tekst.mislukt, "fout");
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
