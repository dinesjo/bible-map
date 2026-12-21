import { journeyContent } from "../data/journey-content.js";
import { additionalPlacesSv } from "./places-sv.js";

// Swedish editorial content keyed by OpenBible ancient ID. Names follow SFB15.
// A missing entry keeps the original English display name and context.
export const placesSv = {
  ...additionalPlacesSv,
  a012705: { ...additionalPlacesSv.a012705,
    summary: "I faraos dröm stiger kor upp ur Nilen. När den första plågan drabbar Egypten förvandlas vattnet i Nilen till blod."
  },
  a3f5814: { ...additionalPlacesSv.a3f5814,
    summary: "Första Moseboken berättar att både Abraham och Isak vistades i Gerar. I båda berättelserna heter kungen Abimelek."
  },
  a079b21: { ...additionalPlacesSv.a079b21,
    summary: "Raamses var en av faraos förrådsstäder. Härifrån gav sig israeliterna av mot Suckot."
  },
  aa28709: { ...additionalPlacesSv.aa28709,
    summary: "Suckot var en lägerplats mellan Raamses och Etam på vägen ut ur Egypten."
  },
  a05ebb7: { ...additionalPlacesSv.a05ebb7,
    summary: "I Refidim saknade folket vatten att dricka. Här blev israeliterna också anfallna av Amalek."
  },
  ac2cef0: { ...additionalPlacesSv.ac2cef0,
    summary: "I 4 Mos 13 ligger Kadesh i öknen Paran när spejarna återvänder. I 4 Mos 20 nämns öknen Zin i berättelsen om hur Mirjam dog och begravdes i Kadesh."
  },
  ab94aea: { ...additionalPlacesSv.ab94aea,
    summary: "Vid Gilgal nära Jeriko slog israeliterna läger efter övergången av Jordan. Josua reste tolv stenar från floden som ett minnesmärke."
  },
  a513646: { ...additionalPlacesSv.a513646,
    summary: "Domarboken berättar hur staden Laish fick namnet Dan. Senare ställde Jerobeam upp en av sina guldkalvar här."
  },
  a80d317: { ...additionalPlacesSv.a80d317,
    summary: "Basha och Omri regerade från Tirsa innan Samaria blev huvudstad i nordriket."
  },
  a3d2f0a: { ...additionalPlacesSv.a3d2f0a,
    summary: "Hesekiel berättar om syner han fick när han var bland de bortförda vid floden Kebar i Babylonien."
  },
  aee679c: { ...additionalPlacesSv.aee679c,
    summary: "Lukas berättar att Jesus mötte ett begravningsfölje vid stadsporten i Nain och väckte en änkas son till liv."
  },
  a7de69e: { ...additionalPlacesSv.a7de69e,
    summary: "När Jesus och lärjungarna gått i land vid Gennesaret kom folk från trakten dit med sina sjuka."
  },
  a9fc13a: { ...additionalPlacesSv.a9fc13a,
    summary: "Markus berättar hur Jesus botade en blind man utanför Betsaida. Lukas nämner orten i berättelsen om när Jesus mättade fem tusen."
  },
  abff59d: { ...additionalPlacesSv.abff59d,
    summary: "Evangelierna nämner Betfage vid Olivberget när Jesus närmade sig Jerusalem."
  },
  ac2c4c5: { ...additionalPlacesSv.ac2c4c5,
    summary: "David gick upp på Olivberget när han flydde från Jerusalem. Lukas berättar att Jesus gick dit för att be innan han greps."
  },
  a2c5cc7: { ...additionalPlacesSv.a2c5cc7,
    summary: "Lod kallas Lydda i Apostlagärningarna. Petrus besökte de troende där när lärjungarna i Joppe skickade bud efter honom."
  },
  a30c937: { ...additionalPlacesSv.a30c937,
    summary: "Filisteerna förde förbundsarken till Ashdod. Apostlagärningarna berättar att Filippus kom hit och fortsatte till Caesarea."
  },
  abc2af0: { ...additionalPlacesSv.abc2af0,
    summary: "Paulus och hans följeslagare seglade från Tyrus till Ptolemais och stannade en dag hos de troende."
  },
  a6d306d: { ...additionalPlacesSv.a6d306d,
    summary: "Barnabas och Saulus lämnade Antiokia och seglade från Seleucia till Cypern."
  },
  afa863b: { ...additionalPlacesSv.afa863b,
    summary: "När Barnabas och Saulus kom till Cypern förkunnade de Guds ord i synagogorna i Salamis."
  },
  a314765: { ...additionalPlacesSv.a314765,
    summary: "I Pafos mötte Paulus och Barnabas ståthållaren Sergius Paulus. Härifrån seglade de vidare till Perge."
  },
  a6c704a: { ...additionalPlacesSv.a6c704a,
    summary: "Paulus och Barnabas kom från Perge till Antiokia i Pisidien. De besökte staden igen på vägen tillbaka till Antiokia i Syrien."
  },
  af5884f: {
    name: "Nasaret",
    summary: "Jesus växte upp i Nasaret. Lukas berättar hur han återvände till synagogan i sin hemstad, läste ur Jesajas bok och talade till folket."
  },
  a031bda: {
    name: "Kana",
    summary: "Johannes berättar att Jesus gjorde sitt första tecken vid ett bröllop i Kana i Galileen. Där förvandlade han vatten till vin."
  },
  af2161c: {
    name: "Kapernaum",
    aliases: ["Kafarnaum"],
    summary: "Jesus hade Kapernaum som utgångspunkt för sin verksamhet vid Galileiska sjön. Evangelierna berättar hur han undervisade och botade människor här."
  },
  a9cf1e8: {
    name: "Galileen",
    summary: "En stor del av Jesu offentliga verksamhet ägde rum i Galileen. Matteus berättar hur Jesus färdades genom området, undervisade och botade sjuka."
  },
  a4f35bc: {
    name: "Betania",
    summary: "I Betania nära Jerusalem bodde Lasarus och hans systrar Marta och Maria. Johannes berättar hur Jesus kom dit efter Lasarus död."
  },
  a15257a: {
    name: "Jerusalem",
    summary: "David regerade i Jerusalem. Här utspelade sig senare Jesu sista dagar, och här predikade apostlarna på pingstdagen."
  },
  af301ca: {
    references: ["Gen 12:10", "Ex 12:41", "Acts 7:36"],
    name: "Egypten",
    summary: "Abram sökte sig till Egypten när det blev hungersnöd i Kanaan. I Andra Moseboken berättas hur Mose ledde israeliterna ut ur slaveriet i Egypten."
  },
  a217d18: {
    name: "Babel", aliases: ["Babylon"],
    summary: "Många från Juda fördes i fångenskap till Babel. I Psaltaren sörjer de landsflyktiga sitt hemland. Jeremia skriver om hoppet att få återvända."
  },
  a041bb3: {
    name: "Samaria",
    summary: "Kung Omri grundade Samaria och gjorde staden till huvudstad i det norra riket, Israel. När assyrierna intog staden gick riket under."
  },
  a64f355: {
    name: "Betel",
    summary: "Jakob gav platsen namnet Betel efter en dröm om en stege som nådde upp till himlen. Senare blev Betel en viktig helgedom i nordriket."
  },
  a160272: {
    references: ["1 Kgs 9:11", "Acts 21:3", "Acts 21:7"],
    name: "Tyrus", aliases: ["Tyros"],
    summary: "Tyrus var en hamnstad vid Medelhavet. På väg till Jerusalem stannade Paulus och hans reskamrater här i sju dagar hos lärjungarna."
  },
  a231f80: {
    name: "Jeriko",
    summary: "Jeriko låg på vägen in i Kanaan för israeliterna. Josuas bok berättar hur de gick runt staden och hur murarna föll."
  },
  aaf03fa: {
    name: "Jeriko",
    summary: "Vid Jeriko botade Jesus den blinde Bartimeus. I staden mötte han också Sackeus, som var förman vid tullen."
  },
  a85151a: {
    name: "Hebron",
    summary: "Abraham bodde i närheten av Hebron, och här begravdes Sara. Senare regerade David i Hebron innan han gjorde Jerusalem till sin huvudstad."
  },
  a69c1d4: {
    name: "Damaskus",
    summary: "Saulus närmade sig Damaskus när han mötte den uppståndne Jesus. Apostlagärningarna berättar hur han döptes och började predika i staden."
  },
  a112427: {
    name: "Betlehem",
    summary: "Betlehem var Davids hemstad och den plats där Jesus föddes. Hit kom också Rut och Noomi från Moab när Noomi återvände till Juda."
  },
  adf74d4: {
    references: ["Gen 12:6", "Josh 24:1", "Josh 24:25"],
    name: "Shekem", aliases: ["Sikem"],
    summary: "Shekem var en av de första platserna där Abram stannade i Kanaan. Här samlade Josua senare Israels stammar för att förnya förbundet med Gud."
  },
  abfba2a: {
    references: ["Ex 19:2", "Ex 19:20"],
    name: "Sinai berg", aliases: ["Sinaiberget"],
    summary: "Andra Moseboken berättar att Mose gick upp på Sinai berg för att möta Gud. Nedanför berget hade israeliterna slagit läger."
  },
  aa8edd2: {
    references: ["Josh 13:3", "Acts 8:26"],
    name: "Gaza",
    summary: "Gaza var en av filisteernas städer. I Apostlagärningarna möter Filippus en etiopisk hovman på vägen från Jerusalem till Gaza."
  },
  a033b84: {
    references: ["Est 1:2", "Neh 1:1"],
    name: "Susa",
    summary: "I Esters bok står Susas borg i centrum. Där fick också Nehemja höra att Jerusalems mur hade rivits ner."
  },
  a5feb15: {
    name: "Efesos", aliases: ["Efesus"],
    summary: "Paulus undervisade i Efesos under sina resor i Mindre Asien. Apostlagärningarna berättar hur församlingen växte och hur det blev upplopp i staden kring dyrkan av Artemis."
  },
  a3e21c6: {
    references: ["1 Kgs 18:19", "1 Kgs 18:20", "1 Kgs 18:42"],
    name: "Karmel", aliases: ["Karmelberget"],
    summary: "På berget Karmel utmanade Elia Baals profeter inför folket. Där återuppbyggde han Herrens altare."
  },
  a58735e: {
    references: ["Acts 10:24", "Acts 23:33", "Acts 25:6"],
    name: "Caesarea", aliases: ["Cesarea", "Kaisarea"],
    summary: "I Caesarea fick officeren Cornelius och hans hushåll höra Petrus förkunna evangeliet. Senare satt Paulus fängslad här och förhördes inför de romerska ståthållarna."
  },
  ae41ab4: {
    name: "Antiokia", aliases: ["Antiokia i Syrien"],
    summary: "I Antiokia kallades lärjungarna för första gången kristna. Församlingen här sände ut Barnabas och Saulus på deras missionsresa."
  },
  ae023a9: {
    name: "Joppe", aliases: ["Jafo", "Jaffa"],
    summary: "Petrus bodde hos garvaren Simon i Joppe. Här fick han en syn, och när Cornelius sändebud kom följde han med dem till Caesarea."
  },
  a282dce: {
    references: ["John 4:4", "Acts 8:14", "Acts 8:25"],
    name: "Samarien",
    summary: "Samarien är området kring den gamla kungastaden Samaria. Jesus färdades genom området, och Apostlagärningarna berättar hur evangeliet spreds här."
  },
  ae50cf1: {
    references: ["Ex 19:1", "Ex 19:2"],
    name: "Sinai öken", aliases: ["Sinaiöknen"],
    summary: "Efter uttåget ur Egypten kom israeliterna till Sinai öken. Där slog de läger mitt emot berget."
  },
  a2e7601: {
    name: "Cypern",
    summary: "Barnabas kom från Cypern. Tillsammans med Saulus seglade han till ön, där de förkunnade Guds ord i Salamis och fortsatte till Pafos."
  },
  a6d9af3: {
    name: "Harran", aliases: ["Haran"],
    summary: "Abrams familj bosatte sig i Harran efter att ha lämnat Ur. Härifrån fortsatte Abram och Saraj mot Kanaan tillsammans med Lot."
  },
  a075d61: {
    name: "Beer-Sheba", aliases: ["Beer-Seba", "Beersheba"],
    summary: "I Beer-Sheba slöt Abraham och Abimelek ett förbund. Första Moseboken berättar också att Jakob stannade här på vägen till Egypten."
  },
  afd9259: {
    name: "Pisga",
    summary: "Från toppen av Pisga, mitt emot Jeriko, fick Mose se landet som Gud hade lovat Abraham, Isak och Jakob."
  },
  a666ea0: {
    name: "Tarsus", aliases: ["Tarsos"],
    summary: "Tarsus i Kilikien var Paulus födelsestad. Hit kom Barnabas för att söka upp honom och ta med honom till Antiokia."
  },
  a6cf75c: {
    name: "Ur",
    summary: "Första Moseboken berättar att Abrahams familj gav sig av från Ur. Tera tog med sig Abram, Saraj och Lot för att resa till Kanaan."
  },
  aff04b8: {
    name: "Perge",
    summary: "Paulus och hans följeslagare kom till Perge i Pamfylien efter sjöresan från Cypern. Här lämnade Johannes dem och återvände till Jerusalem."
  },
  a27b472: {
    name: "Sykar",
    summary: "Sykar var en stad i Samarien nära Jakobs brunn. Johannes berättar hur Jesus stannade vid brunnen och samtalade med en samarisk kvinna."
  },
  // Include namesakes and nearby features so searches can distinguish them.
  a6e060d: { name: "Betania", aliases: ["Betania på andra sidan Jordan", "Betabara"] },
  // Leave Galilee 2 (a4e39f6) in English. SFB15 names Gilgal at Josh 12:23.
  a562fcc: { name: "Galileiska sjön", aliases: ["Gennesarets sjö", "Tiberiassjön", "Kinneretsjön"],
    summary: "Vid Galileiska sjön kallade Jesus fiskare att följa honom. Johannes berättar också hur Jesus visade sig här efter uppståndelsen."
  }
};

// Explain exceptional readings without implying that the linked verse uses
// the atlas name or that a disputed identification has been settled.
export const nameNotesSv = {
  ab45bd3: {
    note: "Enligt Folkbibelns fotnot till Apg 8:27 kom den etiopiske hovmannen från Nubien i dagens Sudan. I Est 1:1 kallas området Nubien och i Est 8:9 Sudan."
  },
  a78e845: {
    note: "I fotnoterna till Ps 48:3 och Jes 14:13 nämns berget Safon. I själva bibeltexten talas det om norr."
  },
  a159029: {
    note: "I Bibel 2000 kommer folket på vägen från Horonajim. I Folkbibeln nämns ingen ort i 2 Sam 13:34."
  },
  a217cc5: {
    note: "I Bibel 2000 nämns vin från Usal bland varorna som fördes till Tyrus. I Folkbibeln saknas namnet i Hes 27:19."
  },
  a4e39f6: {
    aliases: ["Galileen"],
    note: "Översättningarna skiljer sig åt här. Folkbibeln nämner Gilgal i Jos 12:23 medan Bibel 2000 nämner Galileen. Kartan visar den plats som OpenBible kopplar till Galileen."
  },
  a58df35: {
    aliases: ["Gevim"],
    note: "OpenBible använder namnet Gebim. I Jes 10:31 har Folkbibeln Gibeon medan Bibel 2000 har Gevim."
  },
  a6f61d3: {
    note: "OpenBible markerar udden Trogyllium på sjövägen mellan Samos och Miletos. Folkbibeln nämner inte udden i Apg 20:15."
  },
  a8e6824: {
    aliases: ["Elon", "Bet-Hanan"],
    note: "OpenBible har en gemensam post för Elonbeth-hanan. I Folkbibeln står Elon och Bet-Hanan som två skilda namn."
  },
  a9a6f72: {
    note: "OpenBible förknippar den här platsen med Efrons bergsbygd, som nämns i Jos 15:9. Namnet Efron står inte i den länkade versen."
  },
  ab5f357: {
    note: "OpenBible kallar området Helech och placerar det i Kilikien. Namnet Kilikien följer Bibel 2000. Folkbibeln nämner inte området i den här versen."
  },
  ac5cab3: {
    note: "I Bibel 2000 ligger Petor i amaveernas land. Folkbibeln nämner Petor men anger inget namn på området."
  },
  ac6f1a8: {
    note: "Namnet Machalev följer Bibel 2000. Det saknas i Folkbibelns beskrivning av Ashers gräns."
  },
  af66926: {
    note: "I Bibel 2000 står Keriot Hesron som ett namn. Folkbibeln skiljer på Keriot och Hesron."
  },
  a6e831d: { note: "I Bibel 2000 slår Judas läger i Hadasha (1 Mack 7:40). Det är en annan plats än Hadasha i Jos 15:37." }
};

export const journeysSv = Object.fromEntries(
  Object.entries(journeyContent).map(([id, guide]) => [
    id, { title: guide.title.sv, description: guide.description.sv }
  ])
);

export const typesSv = {
  river: "Flod", "mountain range": "Bergskedja", settlement: "Bebyggelse",
  campsite: "Lägerplats", "people group": "Folkgrupp", region: "Område",
  special: "Övrigt", "body of water": "Vattenområde", road: "Väg", canal: "Kanal",
  field: "Åker", "mountain pass": "Bergspass", tree: "Träd", mountain: "Berg",
  "mountain ridge": "Bergsrygg", hill: "Kulle", structure: "Byggnadsverk",
  valley: "Dal", gate: "Port", well: "Brunn", ford: "Vadställe", wadi: "Wadi",
  pool: "Damm", cliff: "Klippbrant", island: "Ö", spring: "Källa",
  "district in settlement": "Stadsdel", "natural area": "Naturområde",
  rock: "Klippa", altar: "Altare", garden: "Trädgård", hall: "Sal",
  forest: "Skog", room: "Rum", fortification: "Befästning", "stone heap": "Stenröse",
  mine: "Gruva", promontory: "Udde"
};

export const precisionSv = {
  "point in modern settlement": "Punkt i en nutida ort",
  "traditional site in modern settlement": "Traditionell plats i en nutida ort",
  "point in visible remains": "Punkt bland synliga lämningar",
  "point in region": "Punkt inom området",
  "point on tel": "Punkt på en ruinkulle",
  "archaeological site in modern settlement": "Arkeologisk plats i en nutida ort",
  "point on mountain": "Punkt på ett berg",
  "mouth of river": "Flodmynning",
  "point along river": "Punkt längs en flod",
  "point on hill": "Punkt på en kulle",
  "point in recent settlement": "Punkt i en ort från senare tid",
  "settlement in region": "Ort i området",
  "point along wadi": "Punkt längs en wadi",
  "point in body of water": "Punkt i ett vattenområde",
  "point on island": "Punkt på en ö",
  "historical site in modern settlement": "Historisk plats i en nutida ort",
  "mouth of wadi": "Mynningen av en wadi",
  "point in mountain range": "Punkt i en bergskedja",
  "point along path": "Punkt längs en stig",
  "point along road": "Punkt längs en väg",
  "archaeological site in recent settlement": "Arkeologisk plats i en ort från senare tid",
  "settlement on island": "Ort på en ö",
  "point in forest": "Punkt i en skog",
  "100 m grid intersection": "Skärningspunkt i ett rutnät med 100 meters rutstorlek",
  "6.5 km": "6,5 km"
};

// Book IDs and OSIS keys always refer to the imported record.
export const booksSv = {
  Gen: ["Första Moseboken", "1 Mos"], Exod: ["Andra Moseboken", "2 Mos"],
  Lev: ["Tredje Moseboken", "3 Mos"], Num: ["Fjärde Moseboken", "4 Mos"],
  Deut: ["Femte Moseboken", "5 Mos"], Josh: ["Josua", "Jos"],
  Judg: ["Domarboken", "Dom"], Ruth: ["Rut", "Rut"],
  "1 Sam": ["Första Samuelsboken", "1 Sam"], "2 Sam": ["Andra Samuelsboken", "2 Sam"],
  "1 Kgs": ["Första Kungaboken", "1 Kung"], "2 Kgs": ["Andra Kungaboken", "2 Kung"],
  "1 Chr": ["Första Krönikeboken", "1 Krön"], "2 Chr": ["Andra Krönikeboken", "2 Krön"],
  Ezra: ["Esra", "Esra"], Neh: ["Nehemja", "Neh"], Esth: ["Ester", "Est"],
  Job: ["Job", "Job"], Ps: ["Psaltaren", "Ps"], Prov: ["Ordspråksboken", "Ords"],
  Eccl: ["Predikaren", "Pred"], Song: ["Höga Visan", "Höga V"], Isa: ["Jesaja", "Jes"],
  Jer: ["Jeremia", "Jer"], Lam: ["Klagovisorna", "Klag"], Ezek: ["Hesekiel", "Hes"],
  Dan: ["Daniel", "Dan"], Hos: ["Hosea", "Hos"], Joel: ["Joel", "Joel"],
  Amos: ["Amos", "Amos"], Obad: ["Obadja", "Ob"], Jonah: ["Jona", "Jona"],
  Mic: ["Mika", "Mika"], Nah: ["Nahum", "Nah"], Hab: ["Habackuk", "Hab"],
  Zeph: ["Sefanja", "Sef"], Hag: ["Haggai", "Hagg"], Zech: ["Sakarja", "Sak"],
  Mal: ["Malaki", "Mal"], Matt: ["Matteusevangeliet", "Matt", "Matteus"],
  Mark: ["Markusevangeliet", "Mark", "Markus"], Luke: ["Lukasevangeliet", "Luk", "Lukas"],
  John: ["Johannesevangeliet", "Joh", "Johannes"], Acts: ["Apostlagärningarna", "Apg"],
  Rom: ["Romarbrevet", "Rom"], "1 Cor": ["Första Korintierbrevet", "1 Kor", "Första Korinthierbrevet"],
  "2 Cor": ["Andra Korintierbrevet", "2 Kor", "Andra Korinthierbrevet"], Gal: ["Galaterbrevet", "Gal"],
  Eph: ["Efesierbrevet", "Ef"], Phil: ["Filipperbrevet", "Fil"], Col: ["Kolosserbrevet", "Kol"],
  "1 Thess": ["Första Tessalonikerbrevet", "1 Tess"], "2 Thess": ["Andra Tessalonikerbrevet", "2 Tess"],
  "1 Tim": ["Första Timoteusbrevet", "1 Tim"], "2 Tim": ["Andra Timoteusbrevet", "2 Tim"],
  Titus: ["Brevet till Titus", "Tit", "Titusbrevet"], Phlm: ["Brevet till Filemon", "Filem", "Filemonbrevet"], Heb: ["Hebreerbrevet", "Heb"],
  Jas: ["Jakobs brev", "Jak"], "1 Pet": ["Första Petrusbrevet", "1 Petr"],
  "2 Pet": ["Andra Petrusbrevet", "2 Petr"], "1 John": ["Första Johannesbrevet", "1 Joh"],
  "2 John": ["Andra Johannesbrevet", "2 Joh"], "3 John": ["Tredje Johannesbrevet", "3 Joh"],
  Jude: ["Judas brev", "Jud"], Rev: ["Uppenbarelseboken", "Upp"]
};
