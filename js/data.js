/* Données du randomizer. Noms français officiels vérifiés sur Kiranico (base de données
   extraite du jeu, https://mhworld.kiranico.com/fr). Les identifiants internes restent
   en anglais : ils servent aux noms des fichiers images (images/monsters/<slug>.webp). */
"use strict";

const slug = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/* Zones : id -> [nom français officiel, identifiant anglais (image)] */
const ZONES = {
  af: ["Forêt ancienne", "Ancient Forest"],
  ww: ["Désert des termites", "Wildspire Waste"],
  ch: ["Plateau de corail", "Coral Highlands"],
  rv: ["Val putride", "Rotten Vale"],
  er: ["Terre des anciens", "Elder's Recess"],
  hr: ["Givre éternel", "Hoarfrost Reach"],
  gl: ["Le Fief glorieux", "Guiding Lands"],
  ar: ["Arène", "Arena"],
  sa: ["Arène spéciale", "Special Arena"],
  sv: ["Vallée secrète", "Secluded Valley"],
  cs: ["Fort de Schrade", "Castle Schrade"],
  ed: ["Cavernes d'El Dorado", "Caverns of El Dorado"],
  cf: ["Croisée des destins", "Confluence of Fates"],
  oi: ["Berceau oublié", "Origin Isle"],
  es: ["Rivière éternelle", "Everstream"],
  sc: ["Garde-provisions Seliana", "Seliana Supply Cache"]
};
const ARENAS = ["ar", "sa"];

/* Monstres : [id anglais, nom français officiel, Iceborne, fin de jeu, piégeable, zones, série d'armure FR, rangs d'armure (L/H/M)]
   Zones : quêtes du jeu où le monstre est la cible (Kiranico), complétées par les expéditions. */
const MONSTERS = [
  ["Great Jagras", "Grand Jagras", 0, 0, 1, "af", "Grand Jagras", "LHM"],
  ["Kulu-Ya-Ku", "Kulu-Ya-Ku", 0, 0, 1, "af ww ar", "Kulu-Ya-Ku", "LHM"],
  ["Pukei-Pukei", "Pukei-Pukei", 0, 0, 1, "af ww sa ar", "Pukei-Pukei", "LHM"],
  ["Barroth", "Barroth", 0, 0, 1, "ww sa ar", "Barroth", "LHM"],
  ["Jyuratodus", "Jyuratodus", 0, 0, 1, "ww", "Jyuratodus", "LHM"],
  ["Tobi-Kadachi", "Tobi-Kadachi", 0, 0, 1, "af sa", "Tobi-Kadachi", "LHM"],
  ["Anjanath", "Anjanath", 0, 0, 1, "af ww sa", "Anjanath", "LHM"],
  ["Rathian", "Rathian", 0, 0, 1, "af ww sa ar", "Rathian", "LHM"],
  ["Tzitzi-Ya-Ku", "Tzitzi-Ya-Ku", 0, 0, 1, "ch ar", "Tzitzi-Ya-Ku", "LHM"],
  ["Paolumu", "Paolumu", 0, 0, 1, "ch sa", "Paolumu", "LHM"],
  ["Great Girros", "Grand Girros", 0, 0, 1, "rv", "Grand Girros", "LHM"],
  ["Radobaan", "Radobaan", 0, 0, 1, "rv sa", "Radobaan", "LHM"],
  ["Legiana", "Legiana", 0, 0, 1, "ch hr sa", "Legiana", "LHM"],
  ["Odogaron", "Odogaron", 0, 0, 1, "ch rv sa ar", "Odogaron", "LHM"],
  ["Rathalos", "Rathalos", 0, 0, 1, "af sa", "Rathalos", "LHM"],
  ["Diablos", "Diablos", 0, 0, 1, "ww sa", "Diablos", "LHM"],
  ["Kirin", "Kirin", 0, 0, 0, "ch hr", "Kirin", "HM"],
  ["Zorah Magdaros", "Zorah Magdaros", 0, 1, 0, "es", "Zorah Magdaros", "M"],
  ["Pink Rathian", "Rathian sakura", 0, 0, 1, "ch ww sa ar", "Rathian sakura", "HM"],
  ["Azure Rathalos", "Rathalos azur", 0, 0, 1, "af er sa ar", "Rathalos azur", "HM"],
  ["Black Diablos", "Diablos noire", 0, 0, 1, "ww sa", "Diablos noire", "HM"],
  ["Dodogama", "Dodogama", 0, 0, 1, "er ar", "Dodogama", "HM"],
  ["Lavasioth", "Lavasioth", 0, 0, 1, "er", "Lavasioth", "HM"],
  ["Uragaan", "Uragaan", 0, 0, 1, "er sa", "Uragaan", "HM"],
  ["Bazelgeuse", "Bazelgeuse", 0, 0, 1, "ww er af ch rv ar", "Bazelgeuse", "HM"],
  ["Nergigante", "Nergigante", 0, 0, 0, "er ar sa", "Nergigante", "HM"],
  ["Teostra", "Teostra", 0, 0, 0, "ww er sc", "Kaiser", "HM"],
  ["Kushala Daora", "Kushala Daora", 0, 0, 0, "af er sc", "Kushala Daora", "HM"],
  ["Vaal Hazak", "Vaal Hazak", 0, 0, 0, "rv", "Vaal Hazak", "HM"],
  ["Xeno'jiiva", "Xeno'jiiva", 0, 1, 0, "cf", "Xeno'jiiva", "H"],
  ["Deviljho", "Deviljho", 0, 0, 1, "af er ww ch rv ar", "Deviljho", "HM"],
  ["Lunastra", "Lunastra", 0, 0, 0, "ww er ar sc", "Imperatrix", "HM"],
  ["Behemoth", "Béhémoth", 0, 1, 0, "er", "", ""],
  ["Kulve Taroth", "Kulve Taroth", 0, 0, 0, "ed", "Kulve Taroth", "HM"],
  ["Leshen", "Leshen", 0, 0, 0, "af", "", ""],
  ["Ancient Leshen", "Vieux leshen", 0, 0, 0, "af", "", ""],
  ["Banbaro", "Banbaro", 1, 0, 1, "hr af er sa ar", "Banbaro", "M"],
  ["Beotodus", "Beotodus", 1, 0, 1, "hr", "Beotodus", "M"],
  ["Barioth", "Barioth", 1, 0, 1, "hr sa ar", "Barioth", "M"],
  ["Frostfang Barioth", "Barioth crocgivre", 1, 0, 1, "hr ar", "Barioth crocgivre", "M"],
  ["Nargacuga", "Nargacuga", 1, 0, 1, "af ch sa ar", "Nargacuga", "M"],
  ["Glavenus", "Glavenus", 1, 0, 1, "ww af er sa", "Glavenus", "M"],
  ["Acidic Glavenus", "Glavenus acide", 1, 0, 1, "rv sa ar", "Glavenus acide", "M"],
  ["Tigrex", "Tigrex", 1, 0, 1, "rv hr ww af er sa ar", "Tigrex", "M"],
  ["Brute Tigrex", "Tigrex berserk", 1, 0, 1, "er sa ar", "Tigrex berserk", "M"],
  ["Brachydios", "Brachydios", 1, 0, 1, "er sa", "Brachydios", "M"],
  ["Raging Brachydios", "Brachydios tempête", 1, 1, 0, "gl", "Brachydios tempête", "M"],
  ["Zinogre", "Zinogre", 1, 0, 1, "af ch sa ar", "Zinogre", "M"],
  ["Stygian Zinogre", "Zinogre stygien", 1, 1, 1, "er sa", "Zinogre stygien", "M"],
  ["Rajang", "Rajang", 1, 0, 1, "ww ar", "Rajang", "M"],
  ["Furious Rajang", "Rajang orage", 1, 1, 1, "hr ar", "Rajang orage", "M"],
  ["Yian Garuga", "Yian Garuga", 1, 0, 1, "af gl sa ar", "Yian Garuga", "M"],
  ["Scarred Yian Garuga", "Yian Garuga balafré", 1, 0, 1, "af ar", "Yian Garuga balafré", "M"],
  ["Gold Rathian", "Rathian d'or", 1, 0, 1, "er sa", "Lunedor", "M"],
  ["Silver Rathalos", "Rathalos d'argent", 1, 0, 1, "er sa", "Solargent", "M"],
  ["Savage Deviljho", "Deviljho carnage", 1, 0, 1, "ww er af ch rv hr ar", "Deviljho carnage", "M"],
  ["Coral Pukei-Pukei", "Pukei-Pukei corail", 1, 0, 1, "ch sa", "Pukei-Pukei corail", "M"],
  ["Fulgur Anjanath", "Anjanath tonnerre", 1, 0, 1, "hr er sa", "Anjanath tonnerre", "M"],
  ["Ebony Odogaron", "Odogaron désastre", 1, 0, 1, "ch af sa", "Odogaron désastre", "M"],
  ["Nightshade Paolumu", "Paolumu belladone", 1, 0, 1, "ww af sa ar", "Paolumu belladone", "M"],
  ["Viper Tobi-Kadachi", "Tobi-Kadachi vipère", 1, 0, 1, "hr sa", "Tobi-Kadachi vipère", "M"],
  ["Shrieking Legiana", "Legiana blizzard", 1, 0, 1, "hr", "Legiana blizzard", "M"],
  ["Seething Bazelgeuse", "Bazelgeuse vulcan", 1, 0, 1, "er sa", "Bazelgeuse vulcan", "M"],
  ["Blackveil Vaal Hazak", "Vaal Hazak fléau", 1, 1, 0, "af rv", "Vaal Hazak fléau", "M"],
  ["Ruiner Nergigante", "Nergigante chaos", 1, 1, 0, "gl oi", "Nergigante chaos", "M"],
  ["Velkhana", "Velkhana", 1, 1, 0, "er hr ar sc", "Velkhana", "M"],
  ["Namielle", "Namielle", 1, 1, 0, "ch ar", "Namielle", "M"],
  ["Shara Ishvalda", "Shara Ishvalda", 1, 1, 0, "oi", "Shara Ishvalda", "M"],
  ["Safi'jiiva", "Safi'jiiva", 1, 1, 0, "sv", "Safi'jiiva", "M"],
  ["Alatreon", "Alatreon", 1, 1, 0, "sv", "Alatreon", "M"],
  ["Fatalis", "Fatalis", 1, 1, 0, "cs", "Fatalis", "M"]
].map(([id, fr, ib, end, trap, zones, set, ranks]) => ({ id, fr, ib: !!ib, end: !!end, trap: !!trap, zones: zones.split(" "), set, ranks, img: "images/monsters/" + slug(id) + ".webp" }));
const MON_BY_ID = Object.fromEntries(MONSTERS.map(m => [m.id, m]));

/* Types d'armes (noms officiels français) */
const WEAPONS = [
  ["Great Sword", "Grande épée"], ["Long Sword", "Épée longue"], ["Sword and Shield", "Épée & bouclier"],
  ["Dual Blades", "Lames doubles"], ["Hammer", "Marteau"], ["Hunting Horn", "Corne de chasse"],
  ["Lance", "Lance"], ["Gunlance", "Lancecanon"], ["Switch Axe", "Morpho-hache"],
  ["Charge Blade", "Volto-hache"], ["Insect Glaive", "Insectoglaive"], ["Bow", "Arc"],
  ["Light Bowgun", "Fusarbalète léger"], ["Heavy Bowgun", "Fusarbalète lourd"]
].map(([id, fr]) => ({ id, fr, img: "images/weapons/" + slug(id) + ".webp" }));

/* Éléments et afflictions : [id, nom, couleur, icône SVG originale] */
const ICON = {
  raw: '<path d="M12 2l3 7 7 1-5 5 1.5 7L12 18.5 5.5 22 7 15 2 10l7-1z"/>',
  fire: '<path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4-1-6 1-9z"/>',
  water: '<path d="M12 2c3 5 7 9 7 13a7 7 0 0 1-14 0c0-4 4-8 7-13z"/>',
  thunder: '<path d="M13 2L4 14h6l-2 8 10-13h-6l3-7z"/>',
  ice: '<path d="M11 2h2v5l3-2 1 1.7-4 2.3v2h2l2.3-4L19 8l-2 3h5v2h-5l2 3-1.7 1-2.3-4h-2v2l4 2.3-1 1.7-3-2v5h-2v-5l-3 2-1-1.7 4-2.3v-2H9l-2.3 4L5 16l2-3H2v-2h5L5 8l1.7-1L9 11h2V9L7 6.7 8 5l3 2z"/>',
  dragon: '<path d="M3 20c3-1 5-4 5-8 0-3 2-6 6-7-1 2 0 3 2 3l5-2-2 4c0 6-5 10-11 10H3zm9-9a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z"/>',
  poison: '<path d="M12 3a7 7 0 0 0-4 12.7V19h8v-3.3A7 7 0 0 0 12 3zm-2.5 9a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm5 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zM9 20h6v2H9z"/>',
  para: '<path d="M12 2l2.5 6.5L21 9l-5 4.5L17.5 21 12 17l-5.5 4L8 13.5 3 9l6.5-.5z" fill-opacity=".35"/><path d="M13 5l-5 8h4l-1 6 5-8h-4z"/>',
  sleep: '<path d="M14 3a9 9 0 1 0 7 13A8 8 0 0 1 14 3z"/><path d="M15 6h5l-5 5h5" fill="none" stroke="currentColor" stroke-width="1.6"/>',
  blast: '<path d="M12 1l2 6 5-4-2 6 6 1-5 3 4 5-6-2-1 6-3-5-4 4 1-6-6-1 5-3-3-5 6 2z"/>'
};
const ELEMENTS = [
  ["raw", "Brut (sans élément)", "#c9b28a"], ["fire", "Feu", "#ff6a2b"], ["water", "Eau", "#3f9cff"],
  ["thunder", "Foudre", "#ffd83a"], ["ice", "Glace", "#9fe3ff"], ["dragon", "Dragon", "#c25cff"],
  ["poison", "Poison", "#b96cd9"], ["para", "Paralysie", "#e6cf4a"], ["sleep", "Sommeil", "#7fb4ff"],
  ["blast", "Explosion", "#ff9d3a"]
].map(([id, fr, color]) => ({ id, fr, color, kind: ["poison", "para", "sleep", "blast"].includes(id) ? "Affliction" : id === "raw" ? "Brut" : "Élément" }));
const svgIcon = (id, color) => `<svg class="ico" viewBox="0 0 24 24" fill="${color || "currentColor"}" aria-hidden="true">${ICON[id] || ""}</svg>`;

/* Armure */
const SLOTS = [["head", "Casque"], ["chest", "Plastron"], ["arms", "Gantelets"], ["waist", "Ceinture"], ["legs", "Jambières"]];
const RANKS = { L: { fr: "Rang inférieur", sfx: [""] }, H: { fr: "Rang supérieur", sfx: [" α", " β"] }, M: { fr: "Rang maître", sfx: [" α+", " β+"] } };

/* Talismans : talents (noms officiels français) */
const CHARM_SKILLS = ["Machine de guerre", "Maître d'armes", "Mise à mort", "Témérité", "Berserker", "Savoir-faire",
  "Afflux de vie", "Bastion", "Cercle de vie", "Ignifuge", "Étanchéité", "Paratonnerre", "Antigel", "Aura draconien",
  "Bouchon d'oreilles", "Pare-vent", "Sismologie", "Crâne d'acier", "Athlète", "Marathonien", "Invulnérabilité",
  "Trompe-la-mort", "Paladin", "Rengainage éclair", "Concentration", "Puissance absolue", "Cogneur", "Destructeur",
  "Pyromane", "Maelstrom", "Feu du ciel", "Blizzard", "Pourfendeur de dragon", "Mort-aux-rats", "Neutralisation",
  "La nuit porte conseil", "Destruction massive", "Affûtage rapide", "Bénédiction", "Corps et âme", "Nerfs d'acier",
  "Métabolisme", "Force latente", "Performance optimale", "Dégainage éclair", "BOUM !", "Bombardier", "Pique-assiette",
  "Chimiste", "Un pour tous", "Héroïsme", "Vengeance"];

/* Options de randomisation (cartes) */
const OPTIONS = [
  { id: "ib", t: "Monstres Iceborne", d: "Rang maître, sous-espèces et nouveaux venus", icon: "ice", on: 1 },
  { id: "end", t: "Fin de jeu", d: "Fatalis, Alatreon, Safi'jiiva, Shara Ishvalda…", icon: "dragon", on: 0 },
  { id: "temp", t: "Monstres alpha", d: "Version aguerrie, plus coriace", icon: "raw", on: 1 },
  { id: "arch", t: "Alpha suprême", d: "La version la plus redoutable", icon: "blast", on: 1 },
  { id: "zone", t: "Tirer la zone", d: "Une zone où le monstre peut être chassé", icon: "water", on: 1 },
  { id: "arena", t: "Arènes possibles", d: "Arène et arène spéciale dans le tirage", icon: "thunder", on: 0 },
  { id: "elem", t: "Élément imposé", d: "Élément ou affliction de l'arme", icon: "fire", on: 1 },
  { id: "mix", t: "Armure mixte", d: "5 pièces de séries différentes", icon: "para", on: 1 },
  { id: "charm", t: "Talisman", d: "Un talisman imposé", icon: "sleep", on: 1 }
];

/* Malus : uniquement des restrictions que le joueur peut respecter sans modifier le jeu.
   ok(ctx) : le malus est-il cohérent avec la chasse tirée ? */
const MALUS = [
  { id: "nopot", t: "Aucun soin", d: "Ni Potion, Méga potion, Potion secrète, Remède d'herbe ni Poudre de vie.", on: 1 },
  { id: "notrap", t: "Aucun piège", d: "Ni Piège à fosse ni Piège électrochoc.", on: 1, ok: c => c.mon.trap },
  { id: "nomantle", t: "Aucune cape", d: "Ni Cape caméléon, Cape du gardien, Cape temporelle… ni mantes.", on: 1 },
  { id: "noamp", t: "Aucun amplificateur", d: "Ni Amplificateur de vie, Amplificateur d'affinité ni Purificateur.", on: 1 },
  { id: "nobuff", t: "Aucune potion de renfort", d: "Ni Potion du démon, Potion de pierre, Graines de force ou de ténacité.", on: 0 },
  { id: "nocamp", t: "Pas de retour au camp", d: "Aucun ravitaillement ni changement d'équipement pendant la chasse.", on: 1 },
  { id: "nobomb", t: "Aucune bombe", d: "Ni Grande bombe baril ni Méga bombe baril.", on: 1 },
  { id: "noflash", t: "Aucune capsule", d: "Ni Capsule aveuglante ni Capsule sonore.", on: 0 },
  { id: "noslinger", t: "Fronde interdite", d: "N'utilise aucune munition de fronde.", on: 0 },
  { id: "nopalico", t: "Sans Palico", d: "Ton compagnon reste au campement.", on: 1 },
  { id: "nofood", t: "Ventre vide", d: "Pas de repas à la cantine avant le départ.", on: 1 },
  { id: "nomount", t: "Pas de chevauchée", d: "Ne monte jamais sur le monstre.", on: 0, ok: c => c.mon.id !== "Zorah Magdaros" },
  { id: "nodeco", t: "Aucun joyau", d: "Retire tous les joyaux de ton équipement.", on: 0 },
  { id: "onefaint", t: "Une seule chance", d: "Au premier évanouissement, la chasse est perdue.", on: 1 },
  { id: "noaug", t: "Arme brute de forge", d: "Ni augmentation ni personnalisation de l'arme.", on: 0 },
  { id: "nocharm", t: "Sans talisman", d: "Aucun talisman équipé.", on: 0, ok: c => !c.charm }
];
