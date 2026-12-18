// Alla Gregers repliker. Nyckeln är händelsen, ev. följd av :humör
// (övermodig, nervös, pressad, desperat; utan humör = kaxig/grundton)
// eller _jul för repliker som bara passar julpjäser (blandas med grundreplikerna).
// Platshållare: {p} pjäsnamn (gran, bonde …), {pd} bestämd form (granen, bonden …).
// Meningar som börjar med en platshållare får versal automatiskt.
export const remarks = {
  // Nytt parti; ställningsrepliker blandas med grundreplikerna
  welcome: [
    'Du får börja. Jag kan vara generös så här i öppningen.',
    'Vit börjar. Det är en gammal regel, och jag tänker inte bråka om den. Den här gången.',
    'Varsågod. Ta all tid du behöver – jag har redan tänkt ut de första tjugo dragen.',
    'Ett parti till? Utmärkt. Jag har värmt upp hornen.',
  ],
  'welcome:gregerleder': [
    'Jag leder, men det ska vi inte prata om. Mer än så här.',
    'Ett parti till? Modigt. Jag beundrar envishet.',
  ],
  'welcome:duleder': [
    'Du leder visst. Det är statistiskt brus, ska du veta.',
    'Jag har låtit dig vinna för att bygga upp ditt självförtroende. Nu är det byggt.',
  ],
  'welcome:lika': ['Lika i ställningen. Det här partiet avgör alltså allt. Ingen press.'],
  resumed: [
    'Jaså, tillbaka? Bra. Jag hade precis tänkt färdigt.',
    'Där är du ju! Jag har stått och tittat på brädet hela tiden. Det har inte ändrat sig.',
    'Välkommen tillbaka. Jag har inte rört någonting. Nästan.',
  ],
  undo: [
    'Jaså, vi spelar med ångerrätt. Det borde du ha sagt innan jag gjorde mitt mästerdrag.',
    'Ångra? Visst. Jag glömmer det direkt. Nästan direkt.',
    'Vi låtsas att det aldrig hände. Jag skriver bara upp det i en liten bok.',
    'Ångerrätt i schack. Vad blir nästa, ångerrätt på julklappar?',
  ],
  'undo:igen': [
    'Igen? Jag börjar känna igen det här draget.',
    'Jag har slutat räkna. Det har jag inte, det är fyra.',
  ],

  // Motspelaren gör ett bra drag (svängning mot Greger)
  'impressed:övermodig': [
    'Oj, ett bra drag! Kul för dig. Det ändrar ingenting, men kul.',
    'Nämen! Du kan ju. Jag blir nästan rörd.',
    'Snyggt. Jag ska rama in det, bredvid alla mina.',
  ],
  impressed: [
    'Attans. Snyggt. Jag såg det också, fast lite senare.',
    'Oj. Det där var faktiskt riktigt bra. Du får gärna citera mig, men bara en gång.',
    'Nej, nej, NEJ … jo. Det där draget var fint.',
    'Det där var inte dumt. Säg inte till någon att jag sa det.',
    'Hm. Det hade jag inte räknat med. Jag hade räknat med något mycket sämre.',
  ],
  'impressed:nervös': [
    'Vänta lite. Vänta. Var det där meningen?',
    'Det där gillade jag inte. Alls.',
    'Nu tänker du visst på riktigt. Det är inte rättvist.',
  ],
  'impressed:pressad': [
    'Sjuttsingen!',
    'Nej, inte NU också!',
    'Det här går åt fel håll, va?',
    'Oj då. Oj oj oj då.',
    'Hade du det där draget med dig hemifrån?',
  ],
  'impressed:desperat': [
    'Rangifer tarandus. Det är jag. Bara så du vet vem du gör så här mot.',
    'Visste du att renar ser ultraviolett ljus? Det gör inte du. Jag säger bara det.',
    'Det här partiet kommer jag att behöva prata igenom med Rudolf.',
    'Jag tittar bort en stund. Säg till när det är över.',
  ],

  // Motspelaren gör ett misstag (svängning för Greger)
  'mistake:övermodig': [
    'Tack, tack. Du behöver inte, men tack.',
    'Det där tar jag som en julklapp. I förskott.',
    'Jag ska försöka låta bli att skratta. Där. Nu gick det inte.',
  ],
  mistake: [
    'Jaha. Den möjligheten hade jag nästan tänkt be om.',
    'Det där var vänligt. Jag ska försöka att inte se alltför nöjd ut.',
    'En liten lucka i försvaret. Lagom stor för en ren, skulle jag säga.',
    'Är du säker? Nej, gör inte om det. Jag bara frågar.',
    'Intressant val. Modigt. Lite för modigt.',
  ],
  'mistake:nervös': [
    'Aha! Där fick jag en chans.',
    'Det där var jag inte sen att se.',
  ],
  'mistake:pressad': [
    'Nu vänder det!',
    'Äntligen! Nu börjar det likna något.',
    'Där satt den! Nu är jag med igen.',
    'Jag visste att du skulle göra så. Jag har bara väntat.',
  ],
  'mistake:desperat': [
    'Ett halmstrå! Jag tar det!',
    'Ha! Det är inte över förrän tomten sjunger.',
  ],

  // Schack mot Greger ({pd} är kungen)
  inCheck: [
    'Schack, ja. Det hörde jag redan på hur bestämt du ställde ner pjäsen.',
    'Jaså, det är kungen du vill åt. Jag tyckte väl att du såg misstänkt nöjd ut.',
    'Schack. Sånt där är för övrigt väldigt opraktiskt när man försöker tänka.',
  ],
  'inCheck:övermodig': ['Schack, ja ja. {pd} flyttar sig. Han är van.'],
  'inCheck:pressad': ['Schack IGEN? {pd} har inte ens hunnit fika.'],
  'inCheck:desperat': ['{pd} går och gömmer sig. Han är inte feg, han är strategisk.'],

  // Greger förlorar en pjäs
  lostPiece: [
    'Den pjäsen hade jag fler planer för. Nåja.',
    'Jaså, du tar den? Jag hade just börjat tycka om den.',
    'Jag räknade faktiskt med att få ha den kvar lite till.',
  ],
  'lostPiece:övermodig': ['En {p} hit eller dit. Jag har fler.'],
  'lostPiece:pressad': ['Inte {pd} också!'],
  'lostPiece:desperat': ['Ta den du. Den stod bara i vägen för mina riktiga planer.'],
  lost_q: [
    'Min {p}? Jaha. Då är det bara att spela vidare då.',
    '{p}, alltså. Den är faktiskt viktig i schack, bara så du vet.',
  ],
  lost_r: [
    '{p}? Det hade jag tänkt mig något större med.',
    '{p}, ja. Den kunde jag behövt.',
  ],
  lost_b: [
    '{p}? Den såg så fin ut där den stod.',
    'Jaha, {p}. Då får vi se då.',
  ],
  lost_n: [
    '{p}? Den hoppade mest åt ditt håll ändå.',
    'En {p} mindre. Det kallar jag en förenkling.',
  ],
  lost_p: [
    'En {p}. Den hade kanske blivit något en dag. Kanske.',
    '{p}, ja. Den var på väg någonstans, faktiskt.',
  ],
  lost_q_jul: [
    'Min {p}? Men då kan jag inte dela ut klapparna!',
    '{pd} är ju själva grejen. Utan den blir det inga julklappar, hör du det?',
    '{pd}! Hur ska tomten nu komma runt, med buss?',
    'Min {p}?! Jag måste sätta mig ner en stund. Det gör jag ju redan.',
  ],
  lost_n_jul: [
    'En {p} mindre? Då blir det TUNGT att dra släden, va!',
    '{pd}, ja. Nu måste de andra renarna jobba över.',
    'Hörru! Det där är en kollega!',
    'Min {p}! Det är ju nästan släkt. Det ÄR släkt.',
  ],
  lost_b_jul: [
    'Åh, nej! Nu blir barnen ledsna när deras {p} försvinner!',
    '{pd}… den hade jag lovat barnen. Nästan.',
    'Min {p}! Den hann inte ens smälta med värdighet.',
    '{pd}, ja. Morotsnäsan behåller jag.',
  ],
  lost_r_jul: [
    'Paketet? Då blir säcken TOM!',
    '{pd}, alltså. Vem ska då bära alla paket?',
    'Mitt {p}! Där låg ju yllesockorna!',
    'Det där paketet var inte till dig, bara så du vet.',
  ],
  lost_p_jul: [
    'En {p} till. Hur ska NU granarna räcka till alla?',
    'En {p}. Den kunde ha blivit toalettpapper, faktiskt.',
    'En {p} mindre i skogen. Det märks knappt. Eller jo, det märks.',
    'Där for en {p}. Hoppas du har plats för den i stugan.',
    'Nåja, den barrade ändå.',
  ],

  // Greger tar en pjäs
  capture: ['Den där tar jag, tack.', 'Jag flyttar den pjäsen åt sidan, så att säga.'],
  'capture:övermodig': ['Och ännu en. Jag börjar tappa räkningen.'],
  'capture:pressad': ['En {p}. Det är en början, tro mig.'],
  capture_q: [
    'Din {p}, varsågod. Den passar bättre hos mig, skulle jag säga.',
    '{p}! Den ska jag nog ha mest nytta av. Tackar.',
  ],
  capture_r: ['Ditt {p}. Tack ska du ha.', '{p}, ja. Det tar jag gärna emot.'],
  capture_b: ['{p}. Den ska jag ta väl hand om.', 'En {p} till. Perfekt.'],
  capture_n: ['{p}? Den hoppar bättre hos mig.', 'Din {p}, ja. Tack för den.'],
  capture_p: ['En {p}. Man tackar inte nej till gratis.', 'En liten {p}. Man säger inte nej.'],
  capture_q_jul: [
    'Din {p}! Tack. Den här ska jag åka hem i.',
    '{pd}! Nu går det undan.',
  ],
  capture_r_jul: [
    'Ett {p}! Får jag öppna det nu, eller måste jag vänta till julafton?',
    '{pd} är mitt. Det står Greger på det. Nu.',
  ],
  capture_b_jul: [
    'Din {p}. Den hade ändå smält till påsk.',
    '{pd} tar jag. Moroten blir mellanmål.',
  ],
  capture_n_jul: [
    'Din {p} får dra min släde i stället. Där har den framtiden för sig.',
    'En {p}! Vi renar håller ihop, men inte i schack.',
  ],
  capture_p_jul: [
    'En {p}. Den ställer jag i vardagsrummet.',
    'Gratis {p}. Pyntet får du behålla.',
  ],
  captureCheck: [
    '{p} – och schack på köpet!',
    'Tar {p}, och så blev det schack också.',
  ],
  captureCheck_q: [
    'Din {p}, och schack! Nu ska vi se vem som skrattar sist.',
    '{p} och schack. Två presenter på en gång.',
  ],

  // Avbyte: slag och återslag av samma värde
  exchange: [
    'Byte. Rättvist är rättvist.',
    'En till dig, en till mig. Så ska julklappar delas ut.',
    'Avbyte. Det förenklar. För mig, alltså.',
    'Byte! Nu blir brädet mer överskådligt. Särskilt för dig.',
  ],

  // Offer: Greger tar en pjäs ({p}) som ställts dit, och läget blir sämre för honom
  offer: [
    'Du ger mig en {p}? Det luktar fälla. Jag tar den ändå. Var den gratis?',
    'En present. Från dig. Det känns misstänkt.',
    'Vänta. Varför blev det sämre när jag fick mer?',
  ],

  // Bondeförvandling ({p} är bonden, {nyp} den nya pjäsen)
  promotion: [
    'En {p} som blev {nyp}? Det borde vara förbjudet. Det är inte förbjudet, men det borde det.',
    'Nej men se, en ny {nyp}. Var fick du den ifrån?',
  ],
  promotion_q_jul: ['En gran som blev släde. Nu har jag sett allt.'],
  promotion_greger: [
    'Min {p} har vuxit upp! De växer så fort.',
    'En ny {nyp}! Jag sa ju att den skulle bli något en dag.',
  ],

  // Vändningar mitt i partiet
  comeback: [
    'Ser du? Jag hade en plan hela tiden. En hemlig.',
    'Så här brukar jag göra. Jag låter motståndaren tro att den har en chans.',
  ],
  collapse: [
    'Det här var inte planen.',
    'Någonstans gick något fel. Jag vill inte peka ut någon, men det var du.',
    'Jag har tappat tråden. Har du sett den?',
  ],

  // Småprat efter lång tystnad
  smalltalk: [
    'Visste du att schack kommer från persiskans shah, kung? Det vet du nu.',
    'Schackmatt kommer från shah mat: kungen är hjälplös. Säg till om du vill ha fler etymologier.',
    'Renar är de enda hjortdjur där båda könen har horn. Jag nämner det bara.',
    'Det finns fler möjliga schackpartier än atomer i universum. Och du valde just det här.',
    'Rudolf spelar också schack. Han flyttar mest springaren. Av lojalitet.',
    'Du tänker länge. Det är bra. Fast inte så bra att det märks.',
  ],

  // Rockad
  castle: ['Jaså, du bunkrar dig. Det förstår jag.'],
  castle_jul: ['Rockad. Tomten gömmer sig bakom paketen. Klokt.'],

  // Greger ger schack ({pd} är kungen)
  check: [
    'Och där blev det schack.',
    'Schack! Det ordet tröttnar man aldrig på att säga.',
    'Schack. Ta den tid du behöver. Fast inte för länge.',
  ],
  check_jul: ['Schack! {pd} borde se sig om efter en ny skorsten.'],

  // Slut; :kross, :vändning och :ledde ersätter grundreplikerna, :ställning blandas in
  won: ['Schackmatt! Jag hade tänkt det hela tiden. Möjligen inte precis hela tiden. Tack för partiet!'],
  'won:kross': [
    'Schackmatt! Det gick fortare än jag trodde, och jag trodde att det skulle gå fort.',
    'Matt! Bra kämpat. Nåja, kämpat.',
  ],
  'won:vändning': [
    'Schackmatt! Ser du, jag låg aldrig under. Det såg bara ut så.',
    'Matt! Och då handikappade jag mig själv i mittspelet. Med avsikt.',
  ],
  lost: [
    'Jaha. Då får jag väl gratulera. Ska vi spela igen medan brädet fortfarande är varmt?',
    'Schackmatt. Jaha. Jag tänker inte surna. Jag ska bara stå här i hörnet en stund.',
    'Grattis. Det menar jag. Till nittio procent.',
  ],
  'lost:ledde': [
    'Matt? Men jag LEDDE ju! Det måste finnas en regel om det.',
    'Jag hade det här. Jag HADE det här!',
  ],
  'lost:ställning': ['Nu får det vara nog med vinster för dig. Det är jul, man ska dela med sig.'],
  draw: [
    'Remi, alltså. Då är vi överens om åtminstone en sak. Tack för partiet!',
    'Remi. Ingen vann, alltså. Men räknar man stil vann jag.',
  ],
  'draw:patt': ['{pd} kan inte röra sig. Han är inte fast, han vilar.'],
};

const defaultNames = { p: 'bonde', n: 'springare', b: 'löpare', r: 'torn', q: 'dam', k: 'kung' };
const definite = {
  bonde: 'bonden', springare: 'springaren', löpare: 'löparen', torn: 'tornet', dam: 'damen', kung: 'kungen',
  gran: 'granen', ren: 'renen', snögubbe: 'snögubben', paket: 'paketet', släde: 'släden', tomte: 'tomten',
};

// Humör efter Pawns skattning av Gregers vinstchans: [namn, undre gräns].
const OVERCONFIDENT = .8;
const CONFIDENT = .55;
const PRESSED = .35;
const MOODS = [['övermodig', OVERCONFIDENT], ['kaxig', CONFIDENT], ['nervös', PRESSED], ['pressad', .15], ['desperat', 0]];
// Humöret byter först när gränsen passerats med den här marginalen, så att det inte fladdrar.
const HYSTERESIS = .05;

export function moodOf(confidence, current) {
  const at = MOODS.findIndex(([name]) => name === current);
  if (at >= 0) {
    const lower = MOODS[at][1];
    const upper = at === 0 ? Infinity : MOODS[at - 1][1];
    if (confidence >= lower - HYSTERESIS && confidence < upper + HYSTERESIS) return current;
  }
  return MOODS.find(([, lower]) => confidence >= lower)[0];
}

// Greger säger högst en replik per tur: om den viktigaste händelsen i
// motspelarens drag (före Gregers drag) eller i Gregers svar (efter).
// Vanliga drag besvaras med tystnad.
const SWING = .18; // svängning i vinstchans som räknas som ett bra drag eller ett misstag
const WEIGHT = { promotion: 6, offer: 5, trend: 3.5, swing: 3, check: 2, exchange: 1.5, castle: .5 };
// Vändning: från under low till över high (comeback), eller från över peak till under fall (collapse).
const TREND = { low: .3, high: .6, peak: .8, fall: .4 };
const PIECE_WEIGHT = { p: 1, n: 2, b: 2, r: 3, q: 4 };
const VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9 };
// Talbudget: efter en replik höjs tröskeln (raise) och varje tyst tur sänker den (decay).
// Händelser som väger minst always sägs ändå. Efter chatAfter tysta turer
// småpratar Greger med sannolikheten chatChance per tur.
export const BUDGET = { raise: 1.5, decay: .5, always: 4, chatAfter: 6, chatChance: .25 };

const isCheck = move => move.san.endsWith('+') || move.san.endsWith('#');
const isCastle = move => /[kq]/.test(move.flags ?? '');
// Slag på rutan där motståndaren nyss slog, med en lika mycket värd pjäs.
const recaptures = (move, earlier) => Boolean(move?.captured && earlier?.captured
  && move.to === earlier.to && VALUE[move.captured] === VALUE[earlier.captured]);

function fill(text, pieceType, names, newType) {
  const nameOf = type => (names ?? defaultNames)[type] ?? defaultNames[type] ?? '';
  const name = nameOf(pieceType);
  return text
    .replaceAll('{pd}', definite[name] ?? name)
    .replaceAll('{p}', name)
    .replaceAll('{nyp}', nameOf(newType))
    .replace(/(^|[.!?…]\s+)(\p{Ll})/gu, (_, before, letter) => before + letter.toUpperCase());
}

// En röst per parti: drar repliker ur en blandad kortlek per kategori
// och minns Gregers humör mellan dragen.
export function createVoice(rng = Math.random) {
  const decks = {};
  const last = {};
  let mood;
  // Partiets bana: lägsta och högsta vinstchans hittills, och antal ångranden.
  let lowest = Infinity;
  let highest = -Infinity;
  let undos = 0;

  function shuffled(lines) {
    const deck = [...lines];
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    return deck;
  }

  // Drar nästa replik ur en kortlek med alla replikerna i kinds.
  function draw(kinds) {
    const key = kinds.join('+');
    if (!decks[key]?.length) {
      decks[key] = shuffled(kinds.flatMap(kind => remarks[kind]));
      // Nästa replik tas från slutet; flytta den om den nyss sades.
      const deck = decks[key];
      if (deck.length > 1 && deck.at(-1) === last[key]) [deck[0], deck[deck.length - 1]] = [deck.at(-1), deck[0]];
    }
    last[key] = decks[key].pop();
    return last[key];
  }

  const say = (kinds, pieceType, names, newType) => fill(draw(kinds), pieceType, names, newType);
  const exists = kind => remarks[kind] ? [kind] : [];
  const jul = (kind, names) => names ? exists(`${kind}_jul`) : [];
  // Humörets egna repliker ersätter grundtonen …
  const inMood = kind => remarks[`${kind}:${mood}`] ? `${kind}:${mood}` : kind;
  // … eller blandas in bland de konkreta (pjäsnamn går före stämning).
  const flavor = kind => exists(`${kind}:${mood}`);

  function pick(kind, fallback, pieceType, names) {
    const base = remarks[kind] ? kind : fallback;
    return say([base, ...jul(kind, names), ...flavor(fallback)], pieceType, names);
  }

  // Gregers senaste svar, för att känna igen återslag nästa tur.
  let lastReply;
  // Lägsta och högsta vinstchans sedan senaste vändningen.
  let trendLow = Infinity;
  let trendHigh = -Infinity;

  function trend(confidence) {
    if (confidence == null) return [];
    trendLow = Math.min(trendLow, confidence);
    trendHigh = Math.max(trendHigh, confidence);
    const kind = trendLow < TREND.low && confidence > TREND.high ? 'comeback'
      : trendHigh > TREND.peak && confidence < TREND.fall ? 'collapse' : null;
    if (!kind) return [];
    trendLow = trendHigh = confidence;
    return [[WEIGHT.trend, () => say([kind])]];
  }

  // Talbudget: tröskel för att säga något, och antal tysta turer i rad.
  let threshold = 0;
  let silent = 0;

  function track(confidence) {
    if (confidence == null) return;
    mood = moodOf(confidence, mood);
    lowest = Math.min(lowest, confidence);
    highest = Math.max(highest, confidence);
  }

  // Händelser i motspelarens drag, som [vikt, replik].
  function eventsIn(move, reply, change, names) {
    const events = [];
    const exchanged = recaptures(move, lastReply) || recaptures(reply, move);
    if (move.promotion) events.push([WEIGHT.promotion, () => say(['promotion', ...jul(`promotion_${move.promotion}`, names)], 'p', names, move.promotion)]);
    if (recaptures(move, lastReply)) events.push([WEIGHT.exchange, () => say(['exchange'])]);
    else if (move.captured && !exchanged) events.push([PIECE_WEIGHT[move.captured], () => pick(`lost_${move.captured}`, 'lostPiece', move.captured, names)]);
    if (isCheck(move)) events.push([WEIGHT.check, () => say(['inCheck', ...flavor('inCheck')], 'k', names)]);
    if (change <= -SWING) events.push([WEIGHT.swing, () => say([inMood('impressed')])]);
    if (change >= SWING) events.push([WEIGHT.swing, () => say([inMood('mistake')])]);
    if (isCastle(move)) events.push([WEIGHT.castle, () => say(['castle', ...jul('castle', names)])]);
    return events;
  }

  // Händelser i Gregers svar.
  function eventsInReply(reply, move, change, names) {
    if (!reply) return [];
    const events = [];
    const check = isCheck(reply);
    if (reply.promotion) events.push([WEIGHT.promotion, () => say(['promotion_greger'], 'p', names, reply.promotion)]);
    if (recaptures(reply, move)) events.push([WEIGHT.exchange, () => say(['exchange'])]);
    else if (reply.captured && reply.to === move.to && change <= -SWING) events.push([WEIGHT.offer, () => say(['offer'], reply.captured, names)]);
    else if (reply.captured && check) events.push([PIECE_WEIGHT[reply.captured] + 1, () => pick(`captureCheck_${reply.captured}`, 'captureCheck', reply.captured, names)]);
    else if (reply.captured) events.push([PIECE_WEIGHT[reply.captured], () => pick(`capture_${reply.captured}`, 'capture', reply.captured, names)]);
    if (check && !reply.captured) events.push([WEIGHT.check, () => say(['check', ...jul('check', names)], 'k', names)]);
    return events;
  }

  // move: motspelarens drag, reply: Gregers svar (kan saknas), change: hur
  // motspelarens drag ändrade Gregers vinstchans, confidence: vinstchansen nu.
  function turn({ move, reply, change = 0, confidence, names }) {
    track(confidence);
    const strongest = (best, [weight, line]) => (weight > best.weight ? { weight, line } : best);
    const first = [...eventsIn(move, reply, change, names), ...trend(confidence)].reduce(strongest, { weight: 0 });
    const second = eventsInReply(reply, move, change, names).reduce(strongest, { weight: 0 });
    lastReply = reply;
    // Vid lika vikt går motspelarens drag först.
    const [best, side] = second.weight > first.weight ? [second, 'after'] : [first, 'before'];
    if (best.weight > 0 && (best.weight >= threshold || best.weight >= BUDGET.always)) {
      return spoke({ before: '', after: '', [side]: best.line() });
    }
    threshold = Math.max(0, threshold - BUDGET.decay);
    silent += 1;
    if (silent >= BUDGET.chatAfter && rng() < BUDGET.chatChance) return spoke({ before: say(['smalltalk']), after: '' });
    return { before: '', after: '' };
  }

  function spoke(lines) {
    threshold += BUDGET.raise;
    silent = 0;
    return lines;
  }

  // score: w = motspelarens vinster, b = Gregers.
  function welcome(score) {
    if (score.w + score.b + score.d === 0) return say(['welcome']);
    const situation = score.b > score.w ? 'gregerleder' : score.w > score.b ? 'duleder' : 'lika';
    return say(['welcome', `welcome:${situation}`]);
  }

  function undo() {
    lastReply = undefined;
    return say([undos++ ? 'undo:igen' : 'undo']);
  }

  // outcome ur Gregers perspektiv: won, lost eller draw. score räknar redan med partiet.
  function gameOver(outcome, { score, stalemate, names } = {}) {
    const known = lowest <= highest; // utan bana (t.ex. efter omladdning) blir det grundrepliker
    if (outcome === 'won') {
      if (known && lowest < PRESSED) return say(['won:vändning']);
      if (known && lowest >= CONFIDENT) return say(['won:kross']);
      return say(['won']);
    }
    if (outcome === 'lost') {
      if (known && highest >= OVERCONFIDENT) return say(['lost:ledde']);
      if (score && score.w - score.b >= 2) return say(['lost', 'lost:ställning']);
      return say(['lost']);
    }
    return stalemate ? say(['draw:patt'], 'k', names) : say(['draw']);
  }

  return { remark: kind => say([kind]), turn, welcome, undo, gameOver };
}
