/* Instellingen van de website. Alleen dit bestand aanpassen; laat leeg wat nog niet geldt. */
window.siteConfig = {

  /* Formspree-endpoint per formulier: feedback staat op de homepage, contact op contact.html.
     Niet leeg laten: zonder geldig endpoint verschijnt dat formulier niet. */
  formspree: {
    feedback: "https://formspree.io/f/myejlvew",
    contact:  "https://formspree.io/f/xnpvozay"
  },

  /* Knop per editie. Zonder url verschijnt er geen knop.
     De url begint met https:// of is een pad in deze map, zoals "download/bestand.html". */
  edities: {
    free: { tekst: "Download ByteCAD Free", url: "https://github.com/HH310512/bytecad-website/releases/latest/download/bytecad-free.html" },
    pro:  { tekst: "Koop ByteCAD Pro", url: "" }
  }
};
