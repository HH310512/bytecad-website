/* Instellingen van de website. Alleen dit bestand aanpassen; laat leeg wat nog niet geldt. */
window.siteConfig = {

  /* Formspree-endpoint per formulier: feedback staat op de homepage, contact op contact.html.
     Niet leeg laten: zonder geldig endpoint verschijnt dat formulier niet. */
  formspree: {
    feedback: "https://formspree.io/f/myejlvew",
    contact:  "https://formspree.io/f/xnpvozay"
  },

  /* Adressen van de knoppen, per taal. Zonder adres verschijnt de knop niet; bij oefeningen verdwijnt het hele blok.
     Gebruik een volledig adres (https://) of een pad vanaf de hoofdmap, zoals "/assets/oefeningen.pdf". */
  links: {
    nl: {
      proberen:   "https://proberen.bytecad.eu/",
      download:   "https://github.com/HH310512/bytecad-website/releases/latest/download/bytecad-free.html",
      oefeningen: "https://github.com/HH310512/bytecad-website/releases/latest/download/bytecad-oefenbestanden.zip",
      pro:        ""
    },
    en: {
      proberen:   "https://proberen.bytecad.eu/en/",
      download:   "https://github.com/HH310512/bytecad-website/releases/latest/download/bytecad-free-en.html",
      oefeningen: "https://github.com/HH310512/bytecad-website/releases/latest/download/bytecad-exercise-files.zip",
      pro:        ""
    }
  }
};
