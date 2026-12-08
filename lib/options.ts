export const EINSATZARTEN = [
  "Gebäudebrand",
  "Fahrzeugbrand",
  "Wald- und Flurbrand",
  "Personenrettung",
  "Notfall- rettungsdienst",
  "Elementarereignis",
  "C-Ereignis",
  "BC-Ereignis",
  "A-Ereignis",
  "Ölspur",
  "Pioniereinsatz",
  "Technische Hilfeleistung",
  "Hilfeleistung Sanität",
  "Bienen/Wespen",
  "Brandmeldeanlage",
  "Falschalarm",
  "Diverse Einsätze",
  "Verkehrsregelung",
  "Saalwache",
] as const;

export const EINSATZORTE = ["Dornach", "Hochwald", "Seewen", "Gempen"] as const;

export const HINTERGRUENDE = [
  { label: "KOWA", value: "/kowa.png" },
  { label: "ADL", value: "/adl.png" },
  { label: "TLF", value: "/tlf.png" },
  { label: "RFZ", value: "/rfz.png" },
  { label: "VRF", value: "/vrf.png" },
  { label: "MTF", value: "/mtf.png" },
] as const;
