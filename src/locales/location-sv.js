// OpenBible describes candidates with a small set of recurring phrases.
// These are modern locations, so use modern Swedish names where established.
// Preserve local site names and quoted research notes verbatim.
const names = {
  "Rhodes": "Rhodos", "Sardinia": "Sardinien", "Ionia": "Jonien", "Ituraea": "Itureen",
  "Illyricum": "Illyrien", "Aenon": "Ainon", "Beth-eden": "Bet-Eden", "Bozez": "Boses",
  "Seneh": "Sene", "Maacah": "Maaka", "Lasaea": "Lasea", "Sheba": "Saba",
  "Gordon’s Calvary": "Gordons Golgota", "Taylor Golgotha": "Taylors Golgota",
  "Scythian Neapolis": "Skytiska Neapolis",
  "Beyond the River": "Området på andra sidan floden", "Euphrates River": "Eufrat",
  "Valley of Gibeon": "Gibeons dal", "Valley of Hebron": "Hebrons dal",
  "Cave of the Patriarchs": "Makpelagrottan", "in the Arabian Peninsula": "På Arabiska halvön",
  "Nahal Avnon Fortress": "Fästningen vid Nahal Avnon", "Feldstein et al Site 34": "Plats 34 (Feldstein m.fl.)",
  "Feldstein et al Site 43": "Plats 43 (Feldstein m.fl.)", "east of Gibeon": "Öster om Gibeon",
  "eastern side of the Sea of Galilee": "Galileiska sjöns östra strand",
  "mouth of Nahr al Kassarah": "Nahr al Kassarahs mynning", "north of the Dead Sea": "Norr om Döda havet",
  "south of Hebron": "Söder om Hebron", "Ajloun Forest Reserve": "Naturreservatet Ajloun",
  "Abarim": "Abarimbergen", "Adriatic and Ionian Seas": "Adriatiska och Joniska havet",
  "Acropolis of Rhodes": "Akropolis på Rhodos", "Aiath": "Ajat",
  "Amphipolis": "Amfipolis", "Antioch in Pisidia": "Antiokia i Pisidien",
  "Antioch on the Orontes": "Antiokia vid Orontes", "Antonia Fortress": "Antoniaborgen",
  "Arabian Peninsula": "Arabiska halvön", "Aram-naharaim": "Aram-Naharajim",
  "Areopagus": "Areopagen", "Armenia": "Armenien", "Asia": "Asien", "Asia Minor": "Mindre Asien",
  "Assyria": "Assyrien", "Athens": "Aten", "Babylonia": "Babylonien",
  "Ballah Lakes": "Ballahsjöarna", "Beersheba": "Beer-Sheba", "Bethlehem": "Betlehem",
  "Bint Jbeil water storage": "Vattenreservoaren i Bint Jbeil",
  "Bitter Lakes": "Bittersjöarna", "Bithynia": "Bitynien", "Broad Wall": "Breda muren",
  "Cabul 2": "Kabuls land", "Canaan": "Kanaan", "Cape Mycale": "Udden vid Mykale",
  "Cape Sideros": "Kap Sideros", "Cappadocia": "Kappadokien", "Carchemish": "Karkemish",
  "Carthage": "Kartago", "Chaldea": "Kaldeen", "Church of the Holy Sepulchre": "Heliga gravens kyrka",
  "Cilicia": "Kilikien", "City of David": "Davids stad", "Cnidus": "Knidos", "Colossae": "Kolosse",
  "Convent of the Sisters of Zion": "Sionssystrarnas kloster", "Corinth": "Korint", "Crete": "Kreta",
  "Crowfoot and Fitzgerald excavation site": "Crowfoots och Fitzgeralds utgrävningsplats",
  "Cush 1": "Nubien", "Cyprus": "Cypern", "Cyrene": "Kyrene", "Dalmatia": "Dalmatien",
  "Damascus": "Damaskus", "Dead Sea": "Döda havet", "Decapolis": "Dekapolis",
  "Egypt": "Egypten", "El Jai Cave": "El Jai-grottan", "Ephesus": "Efesos", "Ephraim 3": "Efraims skog",
  "Ethiopia": "Etiopien", "Etruria": "Etrurien", "Galatia": "Galatien", "Galilee": "Galileen",
  "Gath": "Gat", "Gethsemane": "Getsemane", "Gibeah": "Gibea", "Gihon Spring": "Gihonkällan",
  "Gilead 1": "Gilead", "Goshen 1": "Goshen", "Greece": "Grekland", "Gulf of Aqaba": "Akabaviken",
  "Gulf of Suez": "Suezviken", "Hamath": "Hamat", "Havvoth-jair": "Jairs byar",
  "Hazor": "Hasor", "Herod’s palace in Jerusalem": "Herodes palats i Jerusalem",
  "Hinnom Valley": "Hinnoms dal", "Ibleam": "Jibleam", "Idumea": "Idumeen",
  "India": "Indien", "Israelite Tower": "Israelitiska tornet", "Italy": "Italien",
  "Jaffa Gate": "Jaffaporten", "Jezreel Valley": "Jisreels dal", "Jordan Valley": "Jordandalen",
  "Judea 1": "Judeen", "Judea 2": "Judeen", "Kadesh-barnea": "Kadesh-Barnea",
  "Kebara Swamps": "Kebaraträsken", "Kedesh-naphtali": "Kedesh i Naftali",
  "Kidron Valley": "Kidrondalen", "King’s Highway": "Kungsvägen",
  "Lachish": "Lakish", "Lake Timsah": "Timsahsjön", "Lake Urmia": "Urmiasjön",
  "Laodicea on the Lycus": "Laodicea vid Lykos", "Lebanon": "Libanon", "Libya": "Libyen",
  "Lycaonia": "Lykaonien", "Lycia": "Lykien", "Lydia": "Lydien", "Macedonia": "Makedonien",
  "Madaba Plateau": "Madabaplatån", "Media": "Medien", "Mediterranean Sea": "Medelhavet",
  "Memphis": "Memfis", "Michmash": "Mikmas", "Midian": "Midjan", "Miletus": "Miletos",
  "Mizpah": "Mispa", "Moab 1": "Moab", "Moab 2": "Moabs hedar", "Mount Carmel": "Karmel",
  "Mount Ephraim": "Efraims berg", "Mount Gerizim": "Gerissim", "Mount Lebanon": "Libanonbergen",
  "Mount Moriah": "Moria berg", "Mount Zion": "Sions berg", "Mount of Olives": "Olivberget",
  "Mysia": "Mysien", "Nazareth": "Nasaret", "Negeb": "Negev", "New Paphos": "Nya Pafos",
  "Nicopolis": "Nikopolis", "Nineveh": "Nineve", "North": "Nordlandet", "Ophel": "Ofel",
  "Pamphylia": "Pamfylien", "Pelusiac branch of the Nile": "Nilens pelusiska gren",
  "Perga": "Perge", "Persia": "Persien", "Persian Gulf": "Persiska viken",
  "Philippi": "Filippi", "Philistia": "Filisteen", "Phoenicia": "Fenicien", "Phrygia": "Frygien",
  "Pisidia": "Pisidien", "Pool of Bethesda": "Betesdadammen", "Pool of Siloam": "Siloamdammen",
  "Ramah": "Rama", "Rome": "Rom", "Samaria 2": "Samarien",
  "Sandikli archaeological site in Sidon": "Den arkeologiska platsen Sandikli i Sidon",
  "Sardis": "Sardes", "Scythia": "Skytien", "Sea of Galilee": "Galileiska sjön",
  "Sharon Plain": "Saronslätten", "Shephelah": "Låglandet", "South 3": "Sydlandet",
  "Stepped Stone Structure": "Den trappstegsformade stenkonstruktionen", "Straight Street": "Raka gatan",
  "Syracuse": "Syrakusa", "Syria 2": "Syrien", "Thebes": "Thebe",
  "Three Taverns": "Tres Tabernae", "Transjordan": "Transjordanien", "Tyre": "Tyrus",
  "Ulai canal": "Ulaikanalen", "Upper Egypt": "Övre Egypten", "Valley of Elah": "Terebintdalen",
  "Valley of Jehoshaphat": "Joshafats dal", "Valley of Jericho": "Jerikos dal",
  "Valley of Rephaim": "Refaimdalen", "Valley of Succoth": "Suckots dal",
  "Well of Harod": "Harodskällan", "White Nile": "Vita Nilen",
  "Wilderness of Maon": "Maons öken", "Wilderness of Ziph": "Sifs öken",
  "Zered": "Sered", "Zin Desert": "Öknen Zin", "Zobah": "Soba", "Zorah": "Sorga",
  "along the eastern side of the Sea of Galilee": "Längs Galileiska sjöns östra strand",
  "ancient theater at Mitylene": "Den antika teatern i Mytilene",
  "hills of Ephraim": "Efraims bergsbygd", "intersection of Kidron Valley and Valley of Hinnom": "Där Kidrondalen möter Hinnoms dal",
  "mountains southwest of the Dead Sea": "Bergen sydväst om Döda havet",
  "mouth of the Kishon River": "Kishons mynning", "mouth of the Tigris River": "Tigris mynning",
  "near the mouth of the Jordan River": "Nära Jordans mynning",
  "northern wall of Jerusalem": "Jerusalems norra mur", "plain near Jabal Jinayfah": "Slätten nära Jabal Jinayfah",
  "plateau east of Rammun": "Platån öster om Rammun", "region plateau east of Rammun": "platån öster om Rammun",
  "region east of Gibeon": "området öster om Gibeon", "region north of the Dead Sea": "området norr om Döda havet",
  "region south of Hebron": "området söder om Hebron", "region south of the Lisan": "området söder om Lisan",
  "south of the Lisan": "Söder om Lisan", "southwestern Arabia": "Sydvästra Arabien",
  "upper Huleh Valley": "Övre Huledalen", "western cliff of Wadi Makkuk": "Västra klippbranten i Wadi Makkuk"
};

function site(value) {
  const name = value.replace(/^the /, "");
  if (Object.hasOwn(names, name)) return names[name];
  if (name.endsWith(" River")) return name === "Nile River" ? "Nilen" : "floden " + name.slice(0, -6);
  if (name.startsWith("Mount ")) return "berget " + name.slice(6);
  if (name.endsWith(" Valley")) return name.slice(0, -7) + "dalen";
  return name;
}

export function locationSv(value) {
  if (!value) return value;
  if (Object.hasOwn(names, value)) return names[value];
  const distance = value.match(/^(within|about) ([\d.]+) (km|m) (?:of|around) (.+)$/);
  if (distance) {
    const [, modifier, amount, unit, place] = distance;
    const length = amount.replace(".", ",") + " " + unit;
    return modifier === "within" ? `Inom ${length} från ${site(place)}` : `Cirka ${length} runt ${site(place)}`;
  }
  const between = value.match(/^(between|road between|in the region between) (.+) and (.+)$/);
  if (between) {
    const prefix = { between: "Mellan", "road between": "Vägen mellan", "in the region between": "I området mellan" };
    return prefix[between[1]] + " " + site(between[2]) + " och " + site(between[3]);
  }
  const prefix = { "in the region around": "I området kring", "region around": "Området kring", in: "I", along: "Längs", on: "På" };
  for (const [phrase, label] of Object.entries(prefix)) {
    if (value.startsWith(phrase + " ")) return label + " " + site(value.slice(phrase.length + 1));
  }
  const label = site(value);
  return label[0].toUpperCase() + label.slice(1);
}
