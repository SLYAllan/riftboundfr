import { describe, it, expect } from "vitest";
import { validerPatchOverlay } from "./overlay-validation";
import { defaultOverlayState, castersAffiches, fusionnerPatchs, lireEtatStocke, clampPoints, applyStateUpdate, makeToken, typeReel, recalerMedias, estGenreMedia, echelleOverlay, echelleTexte, secondesChrono, encreSur, nomEtTitre, carteAuCadre, montrerCarteDuCote } from "./overlay";

describe("nomEtTitre", () => {
  it("coupe à la virgule, chinoise comprise", () => {
    expect(nomEtTitre("Kai'Sa, Daughter of the Void")).toEqual(["Kai'Sa", "Daughter of the Void"]);
    expect(nomEtTitre("卡莎，虚空之女")).toEqual(["卡莎", "虚空之女"]);
    expect(nomEtTitre("Annie - Fiery")).toEqual(["Annie", "Fiery"]);
  });

  it("laisse entier un nom sans titre, tiret dans le mot compris", () => {
    expect(nomEtTitre("Légende")).toEqual(["Légende", ""]);
    expect(nomEtTitre("Jarvan-IV")).toEqual(["Jarvan-IV", ""]);
  });
});

describe("montrerCarteDuCote", () => {
  const cartes = (plus: Partial<ReturnType<typeof defaultOverlayState>["cards"]> = {}) => ({ ...defaultOverlayState().cards, ...plus });

  it("pose à droite dans un seul cadre quand rien n'était montré", () => {
    const c = montrerCarteDuCote(cartes(), 1, "Ahri, Alluring");
    expect(c.lists).toEqual([[], ["Ahri, Alluring"]]);
    expect(c.mode).toBe("mixed");
    expect(carteAuCadre(c, 1)).toBe("Ahri, Alluring");
  });

  it("ouvre les deux cadres pour poser à gauche, et laisse la droite vide", () => {
    const c = montrerCarteDuCote(cartes({ lists: [[], ["Jayce, Brilliant Inventor"]] }), 0, "Ahri, Alluring");
    expect(c.mode).toBe("split");
    expect(carteAuCadre(c, 0)).toBe("Ahri, Alluring");
    expect(carteAuCadre(c, 1)).toBeNull();
  });

  it("change une carte de côté : elle quitte l'autre liste", () => {
    const c = montrerCarteDuCote(cartes({ lists: [["Ahri, Alluring"], []], mode: "split", index: [0, -1] }), 1, "Ahri, Alluring");
    expect(c.lists).toEqual([[], ["Ahri, Alluring"]]);
    expect(carteAuCadre(c, 0)).toBeNull();
    expect(carteAuCadre(c, 1)).toBe("Ahri, Alluring");
  });

  it("revient à un seul cadre quand la gauche perd sa dernière carte", () => {
    // Resté en deux cadres, le cadre de gauche, vide, gardait la place du chrono et du logo.
    const c = montrerCarteDuCote(cartes({ lists: [["Jayce, Brilliant Inventor"], ["Ahri, Alluring"]], mode: "split", index: [0, 0] }), 1, "Jayce, Brilliant Inventor");
    expect(c.mode).toBe("mixed");
    expect(carteAuCadre(c, 1)).toBe("Jayce, Brilliant Inventor");
    // Tant qu'il reste une carte à gauche, les deux cadres restent.
    expect(montrerCarteDuCote(cartes({ lists: [["A", "B"], []], mode: "split", index: [0, -1] }), 1, "A").mode).toBe("split");
  });

  it("laisse à l'autre cadre sa carte, même si sa liste a perdu une ligne", () => {
    const c = montrerCarteDuCote(cartes({ lists: [["A", "B", "C"], ["X"]], mode: "split", index: [2, 0] }), 1, "A");
    expect(c.lists).toEqual([["B", "C"], ["X", "A"]]);
    expect(carteAuCadre(c, 0)).toBe("C");
    expect(carteAuCadre(c, 1)).toBe("A");
  });

  it("reste dans un seul cadre à droite, sur la carte posée", () => {
    const c = montrerCarteDuCote(cartes({ lists: [["A"], ["B"]], mode: "mixed", index: [0, 0] }), 1, "Z");
    expect(c.mode).toBe("mixed");
    expect(carteAuCadre(c, 1)).toBe("Z");
  });

  it("coupe la diapo et sort la carte des cartes écartées", () => {
    const c = montrerCarteDuCote(cartes({ lists: [["A"], []], ignored: [["A"], []], mode: "split", auto: true }), 1, "A");
    expect(c.auto).toBe(false);
    expect(c.ignored).toEqual([[], []]);
  });
});

describe("echelleTexte", () => {
  it("laisse à pleine taille un texte qui tient", () => {
    expect(echelleTexte("ROUND 7", 15)).toBe(1);
    expect(echelleTexte("Riftbound France", 13, 2)).toBe(1);
    expect(echelleTexte("", 13, 2)).toBe(1);
  });

  it("réduit une ligne trop longue en proportion", () => {
    expect(echelleTexte("+02:44", 5)).toBeCloseTo(5 / 6);
    expect(echelleTexte("LOSERS BRACKET ROUND 4", 15)).toBeCloseTo(15 / 22);
  });

  it("compte les mots sur deux lignes : aucun ne part sur une troisième", () => {
    // 28 caractères pour 26 de place : compté en caractères, il gardait presque sa
    // taille et « EUROPE » partait en « … ».
    expect(echelleTexte("Regional Championship Europe", 13, 2)).toBeCloseTo(13 / 19);
    expect(echelleTexte("Regional Championship Europe Stuttgart 2026", 13, 2)).toBeCloseTo(13 / 21);
  });

  it("réduit un mot plus long que la ligne, même s'il y a de la place en caractères", () => {
    expect(echelleTexte("Championnatdefrance", 13, 2)).toBeCloseTo(13 / 19);
  });

  it("coupe le chinois entre deux signes", () => {
    expect(echelleTexte("武汉区域公开赛第三轮决赛现场直播比赛", 13, 2)).toBe(1);
    expect(echelleTexte("武汉区域公开赛第三轮决赛现场直播比赛", 13)).toBeCloseTo(13 / 18);
  });

  it("ne descend jamais sous 0,45", () => {
    expect(echelleTexte("W".repeat(120), 13)).toBe(0.45);
  });
});

describe("encreSur", () => {
  it("garde un chiffre lisible sur le fond choisi", () => {
    expect(encreSur("#d2a548")).toBe("#211a29");
    expect(encreSur("#1c60a6")).toBe("#ffffff");
  });
});

describe("overlay logic", () => {
  it("default state has two players, BO3, maxPoints 8, points 0", () => {
    const s = defaultOverlayState();
    expect(s.players).toHaveLength(2);
    expect(s.format).toBe("BO3");
    expect(s.maxPoints).toBe(8);
    expect(s.points).toEqual({ a: 0, b: 0 });
    expect(s.players[0].camBackground).toBe(false);
  });

  it("clampPoints bornes 0..max", () => {
    expect(clampPoints(-3, 8)).toBe(0);
    expect(clampPoints(12, 8)).toBe(8);
    expect(clampPoints(9, 9)).toBe(9);
    expect(clampPoints(4, 8)).toBe(4);
  });

  it("applyStateUpdate merge en profondeur et re-clampe les points sur maxPoints", () => {
    const base = defaultOverlayState();
    const next = applyStateUpdate(base, { maxPoints: 9, points: { a: 9, b: 0 }, players: [{ name: "Squirtle" }, {}] });
    expect(next.maxPoints).toBe(9);
    expect(next.points.a).toBe(9);
    expect(next.players[0].name).toBe("Squirtle");
    const back = applyStateUpdate(next, { maxPoints: 8 });
    expect(back.points.a).toBe(8);
  });

  // Tableau de bord et compagnon écrivent en même temps. Les deux patchs sont
  // appliqués en séquence sur la ligne verrouillée par `saveState` : chacun doit
  // garder son champ, là où deux écritures concurrentes s'écrasaient l'une l'autre.
  it("applyStateUpdate garde deux patchs sur des champs distincts", () => {
    const premier = applyStateUpdate(defaultOverlayState(), { points: { a: 1 } });
    const second = applyStateUpdate(premier, { points: { b: 2 } });
    expect(second.points.a).toBe(1);
    expect(second.points.b).toBe(2);
  });

  // Le décor est un choix de l'état : un habillage sauvé AVANT ce champ n'en a pas,
  // et il doit rester celui d'origine plutôt que de perdre ses cadres en direct.
  it("le décor retombe sur « cams » quand il manque ou qu'il est faux", () => {
    const base = defaultOverlayState();
    expect(base.event.layout).toBe("cams");
    const ancien = applyStateUpdate({ ...base, event: { title: "", round: "" } }, {});
    expect(ancien.event.layout).toBe("cams");
    expect(applyStateUpdate(base, { event: { layout: "nocam" } }).event.layout).toBe("nocam");
    expect(applyStateUpdate(base, { event: { layout: "peu importe" } as never }).event.layout).toBe("cams");
  });

  // L'en-tête d'un envoi est écrit par celui qui envoie : un SVG annoncé « image/png »
  // ne doit pas entrer en base sous ce nom-là.
  it("typeReel lit le format dans les octets, pas dans ce qu'on lui annonce", () => {
    const oct = (...n: number[]) => new Uint8Array(n);
    expect(typeReel(oct(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a))).toBe("image/png");
    expect(typeReel(oct(0xff, 0xd8, 0xff, 0xe0))).toBe("image/jpeg");
    expect(typeReel(oct(0x47, 0x49, 0x46, 0x38, 0x39, 0x61))).toBe("image/gif");
    expect(typeReel(oct(0x52, 0x49, 0x46, 0x46, 1, 2, 3, 4, 0x57, 0x45, 0x42, 0x50))).toBe("image/webp");
    // Un SVG, un fichier vide, un début de RIFF sans WEBP : rien de reconnu.
    expect(typeReel(new TextEncoder().encode("<svg xmlns=\"http://www.w3.org/2000/svg\">"))).toBeNull();
    expect(typeReel(oct())).toBeNull();
    expect(typeReel(oct(0x52, 0x49, 0x46, 0x46, 1, 2, 3, 4, 0x41, 0x56, 0x49, 0x20))).toBeNull();
  });

  it("makeToken génère un slug url-safe de 16+ chars, unique", () => {
    const a = makeToken();
    const b = makeToken();
    expect(a).toMatch(/^[a-z0-9]{16,}$/);
    expect(a).not.toBe(b);
  });

  // Reclic sur la carte à l'écran = cadre vidé. L'état porte -1, et il doit y rester :
  // un plancher à 0 le ramènerait sur la première carte, donc l'affiche ne partirait
  // jamais. Le décor par mode se garde aussi des deux côtés.
  it("garde un index à -1 (cadre vidé) et un décor par mode", () => {
    const base = defaultOverlayState();
    const apres = applyStateUpdate(base, { cards: { ...base.cards, index: [-1, 3] } });
    expect(apres.cards.index).toEqual([-1, 3]);
    // Plus bas que -1, on retombe à -1 : il n'y a rien de moins que « rien ».
    expect(applyStateUpdate(base, { cards: { ...base.cards, index: [-9, 0] } }).cards.index[0]).toBe(-1);

    const fonds = applyStateUpdate(base, { event: { backgroundUrl: "/a.png", backgroundNocamUrl: "/b.png", backgroundCompactUrl: "/c.png" } });
    expect(fonds.event.backgroundUrl).toBe("/a.png");
    expect(fonds.event.backgroundNocamUrl).toBe("/b.png");
    expect(fonds.event.backgroundCompactUrl).toBe("/c.png");

    // Le décor de la nouvelle version a sa propre case : l'écrire ne touche pas celui
    // du direct.
    const v2 = applyStateUpdate(fonds, { event: { background2Url: "/d.png", backgroundCompact2Url: "/e.png" } });
    expect(v2.event.background2Url).toBe("/d.png");
    expect(v2.event.backgroundCompact2Url).toBe("/e.png");
    expect(v2.event.backgroundUrl).toBe("/a.png");
    expect(v2.event.backgroundCompactUrl).toBe("/c.png");
  });

  // La route d'envoi et celle qui sert l'image ne reconnaissent que ces genres-là. Un nom
  // hérité de l'objet (`toString`) passait un `in` et devenait une case en base.
  it("estGenreMedia connaît les décors des deux versions, et rien d'autre", () => {
    for (const g of ["logo", "background", "backgroundNocam", "backgroundCompact", "background2", "backgroundNocam2", "backgroundCompact2"]) {
      expect(estGenreMedia(g)).toBe(true);
    }
    expect(estGenreMedia("toString")).toBe(false);
    expect(estGenreMedia("background3")).toBe(false);
  });

  // « Nouveau lien » change le jeton, et les images sont servies SOUS le jeton. Sans
  // recalage, leurs adresses pointaient dans le vide et l'habillage perdait son logo
  // et son décor sans rien dire.
  it("recalerMedias suit le jeton, et ne touche à rien d'autre", () => {
    const event = {
      ...defaultOverlayState().event,
      logoUrl: "/api/overlay/vieux/media/logo?v=1",
      backgroundUrl: "/api/overlay/vieux/media/background?v=2",
      backgroundNocamUrl: "https://exemple.test/decor.png",
      backgroundCompactUrl: "/api/overlay/vieux/media/backgroundCompact?v=3",
      background2Url: "/api/overlay/vieux/media/background2?v=4",
    };
    const apres = recalerMedias(event, "vieux", "neuf");
    expect(apres.background2Url).toBe("/api/overlay/neuf/media/background2?v=4");
    expect(apres.logoUrl).toBe("/api/overlay/neuf/media/logo?v=1");
    expect(apres.backgroundUrl).toBe("/api/overlay/neuf/media/background?v=2");
    // Une image hébergée ailleurs n'a rien à voir avec le jeton : on n'y touche pas.
    expect(apres.backgroundNocamUrl).toBe("https://exemple.test/decor.png");
    expect(apres.backgroundCompactUrl).toBe("/api/overlay/neuf/media/backgroundCompact?v=3");
  });

  // Une source OBS réglée ailleurs qu'à 1920x1080 laissait la toile ancrée en haut à
  // gauche : le décor débordait à droite et tout paraissait poussé de ce côté.
  it("echelleOverlay tient dans la source sans déformer", () => {
    expect(echelleOverlay(1920, 1080)).toBe(1);
    expect(echelleOverlay(1600, 900)).toBeCloseTo(0.8333, 4);
    // Source plus large que haute : c'est la hauteur qui borne, sinon on déborde en bas.
    expect(echelleOverlay(1920, 720)).toBeCloseTo(2 / 3, 4);
    // Source plus grande : on remplit, on ne laisse pas une toile perdue dans un coin.
    expect(echelleOverlay(3840, 2160)).toBe(2);
    // Une taille absurde ne doit pas faire disparaître l'habillage.
    expect(echelleOverlay(0, 0)).toBe(1);
  });
});

describe("secondesChrono", () => {
  const T0 = Date.parse("2026-08-21T12:00:00.000Z");
  const dans = (secondes: number) => new Date(T0 + secondes * 1000).toISOString();

  it("rend null sans chrono lancé", () => {
    expect(secondesChrono({}, T0)).toBeNull();
    expect(secondesChrono({ endsAt: null }, T0)).toBeNull();
  });

  it("décompte jusqu'à zéro et s'y arrête", () => {
    expect(secondesChrono({ endsAt: dans(90) }, T0)).toBe(90);
    expect(secondesChrono({ endsAt: dans(-40) }, T0)).toBe(0);
  });

  it("passe sous zéro quand le dépassement est demandé", () => {
    expect(secondesChrono({ endsAt: dans(-40), timerDepassement: true }, T0)).toBe(-40);
    // Lancé sur zéro : le chrono monte au lieu de descendre.
    expect(secondesChrono({ endsAt: dans(-125), timerDepassement: true }, T0)).toBe(-125);
  });

  it("laisse le chrono qui monte passer sous zéro", () => {
    // Lancé maintenant, il vaut zéro puis file en négatif : c'est l'affichage qui
    // en fait un temps écoulé, sans plus ni rouge.
    expect(secondesChrono({ endsAt: dans(0), timerMonte: true }, T0)).toBe(0);
    expect(secondesChrono({ endsAt: dans(-75), timerMonte: true }, T0)).toBe(-75);
    // Sans l'option, le même état resterait collé à zéro.
    expect(secondesChrono({ endsAt: dans(-75) }, T0)).toBe(0);
  });

  it("fige le temps en pause, dépassement compris", () => {
    expect(secondesChrono({ endsAt: dans(999), paused: 42 }, T0)).toBe(42);
    // Sans l'option, une pause prise en prolongation reste à zéro.
    expect(secondesChrono({ paused: -30 }, T0)).toBe(0);
    expect(secondesChrono({ paused: -30, timerDepassement: true }, T0)).toBe(-30);
  });
});

describe("écrans du stream", () => {
  it("donne les écrans par défaut à un état d'avant ces champs", () => {
    const s = applyStateUpdate({ ...defaultOverlayState(), ecrans: undefined } as never, {});
    expect(s.ecrans).toEqual({ casters: { visible: false, liste: [] }, metagame: { titre: "METAGAME", lienTournoi: "", coupe: 0, manuel: [] } });
    expect(s.players[0].deck).toBe("");
    expect(validerPatchOverlay(JSON.parse(JSON.stringify(s))).ok).toBe(true);
  });

  it("borne les casters, le deck et la saisie à la main", () => {
    const s = applyStateUpdate(defaultOverlayState(), { players: [{ deck: "x".repeat(5000) }, {}], ecrans: { casters: { visible: true, liste: Array(6).fill({ nom: "a", detail: "" }) }, metagame: { manuel: [{ legende: "Riven, The Exile", joueurs: -3 }] } } } as never);
    expect(s.players[0].deck).toHaveLength(4000);
    expect(s.ecrans.casters.liste).toHaveLength(4);
    expect(s.ecrans.metagame.manuel[0].joueurs).toBe(0);
  });

  it("fusionne deux patchs d'écrans sans perdre l'autre écran", () => {
    const f = fusionnerPatchs({ ecrans: { casters: { visible: true, liste: [] } } } as never, { ecrans: { metagame: { titre: "T" } } } as never);
    expect(f.ecrans).toEqual({ casters: { visible: true, liste: [] }, metagame: { titre: "T" } });
  });

  it("recale les nouveaux décors sur le nouveau jeton", () => {
    const e = recalerMedias({ ...defaultOverlayState().event, plaqueCasterUrl: "/api/overlay/ancien/media/plaqueCaster?v=1" }, "ancien", "neuf");
    expect(e.plaqueCasterUrl).toBe("/api/overlay/neuf/media/plaqueCaster?v=1");
  });

  it("ne garde que les casters nommés", () => {
    expect(castersAffiches([{ nom: " ", detail: "x" }, { nom: "Burts", detail: "" }])).toEqual([{ nom: "Burts", detail: "" }]);
  });
});

describe("lireEtatStocke", () => {
  it("rend un état complet à partir d'un état stocké avant les écrans du stream", () => {
    const ancien = { ...defaultOverlayState(), ecrans: undefined, players: [{ name: "Alice" }, { name: "Bob" }] };
    const s = lireEtatStocke(ancien);
    expect(s.ecrans.casters).toEqual({ visible: false, liste: [] });
    expect(s.players[0]).toMatchObject({ name: "Alice", deck: "" });
  });

  it("rend l'état par défaut pour un contenu illisible", () => {
    expect(lireEtatStocke(null).ecrans.metagame.titre).toBe("METAGAME");
  });
});

describe("écrans du stream, patchs partiels", () => {
  it("garde la liste des casters quand un patch ne change que l'affichage", () => {
    const base = applyStateUpdate(defaultOverlayState(), { ecrans: { casters: { visible: false, liste: [{ nom: "Burts", detail: "" }] } } } as never);
    const s = applyStateUpdate(base, { ecrans: { casters: { visible: true } } } as never);
    expect(s.ecrans.casters).toEqual({ visible: true, liste: [{ nom: "Burts", detail: "" }] });
  });

  it("fusionne deux patchs du même écran champ par champ", () => {
    const f = fusionnerPatchs({ ecrans: { metagame: { titre: "A" } } } as never, { ecrans: { metagame: { coupe: 8 } } } as never);
    expect(f.ecrans).toEqual({ metagame: { titre: "A", coupe: 8 } });
  });

  it("laisse effacer le titre du metagame, et ne le remplit que s'il n'a jamais été écrit", () => {
    expect(applyStateUpdate(defaultOverlayState(), { ecrans: { metagame: { titre: "" } } } as never).ecrans.metagame.titre).toBe("");
    expect(applyStateUpdate({ ...defaultOverlayState(), ecrans: undefined } as never, {}).ecrans.metagame.titre).toBe("METAGAME");
  });
});
