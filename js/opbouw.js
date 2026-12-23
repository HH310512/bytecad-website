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
  var PLEK  = [0, .17, .34, .52, .68, .82, .95];
  var KOP_WEG = .06;

  var hero = canvas.closest(".hero");
  var loop = hero.querySelector(".hero-loop");
  var stappen = hero.querySelectorAll(".opbouw-stappen li");
  var ctx = canvas.getContext("2d");
  var beelden = [], blobs = [];
  var getekend = -1, stand = 0, doel = 0, stap = -2, bezig = false;

  /* kies de reeks op de werkelijke breedte in schermpixels, zodat het beeld scherp blijft zonder onnodig te laden */
  var klein = innerWidth <= 900;
  var pixels = canvas.clientWidth * (devicePixelRatio || 1);
  var reeks = klein && pixels <= 1300 ? ["klein", 1080, 750] : pixels <= 1250 ? ["midden", 1200, 833] : ["groot", 1800, 1250];
  var pad = "assets/img/opbouw/" + reeks[0] + "/";
  canvas.width = reeks[1];
  canvas.height = reeks[2];

  function teken(){
    /* nog niet geladen: neem het dichtstbijzijnde beeld dat er wel is */
    var n = Math.round(stand), i = -1;
    for (var d = 0; d < AANTAL && i < 0; d++) {
      if (beelden[n - d]) i = n - d; else if (beelden[n + d]) i = n + d;
    }
    if (i < 0 || i === getekend) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmaps[i] || beelden[i], 0, 0, canvas.width, canvas.height);
    getekend = i;
    klaarzetten(i);
  }

  /* pak de beelden rond het huidige alvast uit, buiten het scrollen om. Alleen deze blijven uitgepakt in het geheugen. */
  var bitmaps = {}, onderweg = {}, VOORUIT = reeks[0] === "groot" ? 7 : 12;
  function klaarzetten(i){
    if (!window.createImageBitmap) return;
    Object.keys(bitmaps).forEach(function(k){
      if (Math.abs(k - i) > VOORUIT + 4) { bitmaps[k].close(); delete bitmaps[k]; }
    });
    for (var d = 0; d <= VOORUIT; d++) { pakUit(i + d); pakUit(i - d); }
  }
  function pakUit(i){
    if (!blobs[i] || bitmaps[i] || onderweg[i]) return;
    onderweg[i] = true;
    createImageBitmap(blobs[i]).then(function(b){ delete onderweg[i]; bitmaps[i] = b; }, function(){ delete onderweg[i]; });
  }

  function lees(){
    var r = loop.getBoundingClientRect();
    var p = Math.max(0, Math.min(1, (innerHeight - r.top) / r.height));
    var k = 0;
    while (k < PLEK.length - 2 && p >= PLEK[k + 1]) k++;
    var deel = Math.min(1, (p - PLEK[k]) / (PLEK[k + 1] - PLEK[k]));
    doel = BEELD[k] + deel * (BEELD[k + 1] - BEELD[k]);

    /* naast elkaar maakt de kop plaats voor de stappen; op een klein scherm staat hij erboven */
    var nu = p < KOP_WEG && innerWidth > 900 ? -1 : k;
    if (nu !== stap) {
      stap = nu;
      hero.classList.toggle("bezig", nu >= 0);
      stappen.forEach(function(li, i){
        li.classList.toggle("nu", i === nu);
        li.classList.toggle("voorbij", i < nu);
      });
    }
  }

  function beweeg(){
    lees();
    var verschil = doel - stand;
    stand = Math.abs(verschil) < .3 ? doel : stand + verschil * .22;
    teken();
    bezig = stand !== doel;
    if (bezig) requestAnimationFrame(beweeg);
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
    var plaats = function(bron){
      var img = new Image();
      img.onload = function(){
        var klaar = function(){
          beelden[i] = img;
          if (getekend < 0 || Math.abs(i - stand) < Math.abs(getekend - stand)) { getekend = -1; start(); }
          else if (Math.abs(i - stand) <= VOORUIT) pakUit(i);
          laad();
        };
        img.decode ? img.decode().then(klaar, klaar) : klaar();
      };
      img.onerror = laad;
      img.src = bron;
    };
    /* via http als blob, zodat uitpakken buiten de hoofdtaak gebeurt; als los bestand geopend gewoon als afbeelding */
    if (window.fetch && /^http/.test(location.protocol)) {
      fetch(url).then(function(r){ if (!r.ok) throw 0; return r.blob(); })
        .then(function(b){ blobs[i] = b; plaats(URL.createObjectURL(b)); })
        .catch(laad);
    } else plaats(url);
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
