/* Scroll-effect in de hero: het model groeit mee met het scrollen.
   De 77 beelden in assets/img/opbouw/ komen uit de tijdlijn van het voorbeeldmodel in ByteCAD. */
(function(){
  "use strict";
  var html = document.documentElement;
  var canvas = document.getElementById("opbouw");
  if (!canvas || !html.classList.contains("beweegt")) return;

  var AANTAL = 77;
  /* eerste beeld van elke stap, en waar in het scrollen (0 tot 1) die stap begint */
  var BEELD = [0, 8, 20, 37, 50, 61, 76];
  var PLEK  = [0, .23, .38, .54, .69, .83, .96];
  var KOP_WEG = .08;
  var NALOOP = 110;                 /* hoe rustig het model het scrollen volgt, in milliseconden */

  var hero = canvas.closest(".hero");
  var loop = hero.querySelector(".hero-loop");
  var stappen = hero.querySelectorAll(".opbouw-stappen li");
  var ctx = canvas.getContext("2d");
  var stand = 0, doel = 0, plek = -1, stap = -2;
  var bezig = false, vorigeTijd = 0, laatstGescrold = 0;
  var richting = 1, tempo = 0;      /* tempo in beelden per milliseconde */
  var mengen = true, frameduur = 16;

  /* kies de reeks op de werkelijke breedte in schermpixels, zodat het beeld scherp blijft zonder onnodig te laden.
     Een lichte computer krijgt nooit de grootste reeks. */
  var klein = innerWidth <= 900;
  var licht = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
  var pixels = canvas.clientWidth * (devicePixelRatio || 1);
  var reeks = klein && pixels <= 1300 ? ["klein", 1080, 750] : pixels <= 1250 || licht ? ["midden", 1200, 833] : ["groot", 1800, 1250];
  /* vanaf dit script gerekend, zodat het pad ook klopt voor de pagina's in en/ */
  var pad = new URL("../assets/img/opbouw/" + reeks[0] + "/", document.currentScript.src).href;
  canvas.width = reeks[1];
  canvas.height = reeks[2];

  /* zoveel beelden rond het huidige staan uitgepakt klaar. Het maximum begrenst het geheugen. */
  var groot = reeks[0] === "groot";
  var VOORUIT = groot ? 8 : 16, ACHTERUIT = groot ? 4 : 6, MAX_UITGEPAKT = groot ? 16 : 26;

  /* blobs: gedownload. beelden: uitgepakt en direct te tekenen. */
  var blobs = [], beelden = {}, onderweg = {}, aantalOnderweg = 0, uitpakduur = 20;
  var viaBlob = !!(window.fetch && window.createImageBitmap && /^http/.test(location.protocol));

  function dichtstbij(lijst, n){
    for (var d = 0; d < AANTAL; d++) {
      if (lijst[n - d]) return n - d;
      if (lijst[n + d]) return n + d;
    }
    return -1;
  }

  /* teken het beeld bij de stand. Tussen twee beelden in vloeien ze in elkaar over, zodat het model niet verspringt. */
  var getekend = "";
  function teken(){
    var a = Math.floor(stand), b = a + 1, f = 0;
    if (!beelden[a] && beelden[a - 1]) a--;
    if (!beelden[b] && beelden[b + 1]) b++;
    if (mengen && beelden[a] && beelden[b]) f = Math.round((stand - a) / (b - a) * 50) / 50;
    if (f === 0 || f === 1) {
      /* heel beeld, of nog niet klaar: neem het dichtstbijzijnde dat er wel is, zodat het scrollen nooit hoeft te wachten */
      a = dichtstbij(beelden, Math.round(stand));
      f = 0;
      if (a < 0) return;
    }
    var nieuw = a + ":" + b + ":" + f;
    if (getekend === nieuw) return;
    getekend = nieuw;
    ctx.globalCompositeOperation = "copy";
    ctx.globalAlpha = 1 - f;
    ctx.drawImage(beelden[a], 0, 0, canvas.width, canvas.height);
    if (f) {
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = f;
      ctx.drawImage(beelden[b], 0, 0, canvas.width, canvas.height);
    }
  }

  /* kies het beeld dat nu het hardst nodig is: eerst in de scrollrichting, met voorsprong als uitpakken lang duurt */
  function kies(){
    var n = Math.round(stand), i, d;
    var voorsprong = Math.min(VOORUIT - 2, Math.round(tempo * uitpakduur));
    var mag = function(i){ return blobs[i] && !beelden[i] && !onderweg[i]; };
    /* gaat het scrollen sneller dan het uitpakken, dan eerst om en om: overvloeien vult de rest op */
    if (tempo * uitpakduur > 1) for (d = voorsprong; d <= VOORUIT; d++) if ((n + d) % 2 === 0 && mag(i = n + d * richting)) return i;
    for (d = voorsprong; d <= VOORUIT; d++) if (mag(i = n + d * richting)) return i;
    for (d = voorsprong - 1; d >= -ACHTERUIT; d--) if (mag(i = n + d * richting)) return i;
    /* rond de stand is nog niets gedownload: neem wat er het dichtst bij ligt */
    i = dichtstbij(blobs, n);
    return i >= 0 && Math.abs(i - n) > VOORUIT && mag(i) ? i : -1;
  }
  /* uitpakken gebeurt buiten de hoofdtaak, hooguit twee tegelijk, zodat een trage computer geen achterstand opbouwt */
  function pakUit(){
    while (viaBlob && aantalOnderweg < 2) {
      var i = kies();
      if (i < 0) return;
      pakEenUit(i);
    }
  }
  function pakEenUit(i){
    var begin = performance.now();
    onderweg[i] = true;
    aantalOnderweg++;
    createImageBitmap(blobs[i]).then(function(b){
      beelden[i] = b;
      uitpakduur += (performance.now() - begin - uitpakduur) * .2;
      ruimOp();
    }, function(){ blobs[i] = null; }).then(function(){
      delete onderweg[i];
      aantalOnderweg--;
      pakUit();
      start();
    });
  }
  function ruimOp(){
    var midden = stand + richting * (VOORUIT - ACHTERUIT) / 2;
    var over = Object.keys(beelden).sort(function(x, y){ return Math.abs(x - midden) - Math.abs(y - midden); });
    over.slice(MAX_UITGEPAKT).forEach(function(k){ beelden[k].close(); delete beelden[k]; });
  }

  function lees(nu){
    var r = loop.getBoundingClientRect();
    var p = Math.max(0, Math.min(1, (innerHeight - r.top) / r.height));
    if (p !== plek) { plek = p; laatstGescrold = nu; }
    var k = 0;
    while (k < PLEK.length - 2 && p >= PLEK[k + 1]) k++;
    var deel = Math.min(1, (p - PLEK[k]) / (PLEK[k + 1] - PLEK[k]));
    doel = BEELD[k] + deel * (BEELD[k + 1] - BEELD[k]);

    /* naast elkaar maakt de kop plaats voor de stappen; op een klein scherm staat hij erboven */
    var s = p < KOP_WEG && innerWidth > 900 ? -1 : k;
    if (s !== stap) {
      stap = s;
      hero.classList.toggle("bezig", s >= 0);
      stappen.forEach(function(li, i){
        li.classList.toggle("nu", i === s);
        li.classList.toggle("voorbij", i < s);
      });
    }
  }

  function beweeg(nu){
    var dt = vorigeTijd ? Math.max(1, nu - vorigeTijd) : 16;
    /* haalt het apparaat het niet, dan stopt het overvloeien: dat scheelt de helft van het tekenwerk */
    if (mengen && vorigeTijd && dt < 250) {
      frameduur += (dt - frameduur) * .05;
      if (frameduur > 28) mengen = false;
    }
    vorigeTijd = nu;

    lees(nu);
    /* staat het scrollen stil, eindig dan op een heel beeld: dat is het scherpst */
    var rust = nu - laatstGescrold > 150;
    if (rust) doel = Math.round(doel);

    /* op tijd gebaseerd, zodat het op elk scherm en elke computer even snel gaat */
    var verschil = doel - stand;
    var was = stand;
    stand = Math.abs(verschil) < .02 ? doel : stand + verschil * (1 - Math.exp(-Math.min(dt, 100) / NALOOP));
    if (stand !== was) richting = stand > was ? 1 : -1;
    tempo = Math.abs(stand - was) / dt;

    teken();
    pakUit();
    bezig = stand !== doel || !rust;
    if (bezig) requestAnimationFrame(beweeg); else vorigeTijd = 0;
  }
  function start(){ if (!bezig) { bezig = true; requestAnimationFrame(beweeg); } }

  /* eerst een grove reeks, daarna de tussenliggende beelden */
  var volgorde = [], gehad = {};
  [16, 8, 4, 2, 1].forEach(function(s){
    for (var i = 0; i < AANTAL; i += s) if (!gehad[i]) { gehad[i] = true; volgorde.push(i); }
  });
  function laad(){
    if (!volgorde.length) return;
    var i = volgorde.shift(), url = pad + (i < 10 ? "0" : "") + i + ".webp";
    if (viaBlob) {
      fetch(url).then(function(r){ if (!r.ok) throw 0; return r.blob(); })
        .then(function(b){ blobs[i] = b; pakUit(); })
        .then(laad, laad);
      return;
    }
    /* als los bestand geopend of in een oudere browser: gewone afbeeldingen */
    var img = new Image();
    img.onload = function(){
      var klaar = function(){ beelden[i] = img; start(); laad(); };
      img.decode ? img.decode().then(klaar, klaar) : klaar();
    };
    img.onerror = laad;
    img.src = url;
  }
  for (var n = 0; n < 6; n++) laad();

  /* Tab terug naar een knop in de kop terwijl die is weggeschoven: ga naar het begin, zodat de knop zichtbaar is */
  hero.querySelector(".hero-tekst").addEventListener("focusin", function(){
    if (hero.classList.contains("bezig") && innerWidth > 900) scrollTo({ top: 0, behavior: "instant" });
  });

  addEventListener("scroll", start, { passive: true });
  addEventListener("resize", start);
  start();
})();
