// The itinerary order follows the named narrative. Collections group scenes from
// different accounts or periods. A stop can be a landmark mentioned in passing.
// Each reference starts on a verse indexed for this ancient ID. Where the story
// continues, ranges give the inclusive end verses [ESV, SFB15] in that chapter.
export const journeyContent = {
  abraham_route: {
    kind: "journey",
    title: { sv: "Abrahams vandring", en: "Abraham's migration" },
    description: {
      sv: "Följ Abraham, som först hette Abram, från Ur till Kanaan, vidare till Egypten och tillbaka. Här ser du några av platserna i Första Moseboken 11–21.",
      en: "Follow Abraham, first called Abram, from Ur to Canaan, on to Egypt and back. These are selected places from Genesis 11–21."
    },
    stops: [
      {
        id: "a6cf75c",
        text: {
          sv: "Tera lämnade Ur för att bege sig till Kanaan. Med sig hade han sonen Abram, sonhustrun Saraj och sonsonen Lot.",
          en: "Terah set out from Ur for Canaan with his son Abram, his daughter-in-law Sarai and his grandson Lot."
        },
        references: ["Gen 11:31"]
      },
      {
        id: "a6d9af3",
        text: {
          sv: "Familjen bosatte sig i Harran. Abram var 75 år när han lämnade staden och fortsatte mot Kanaan med Saraj och Lot.",
          en: "The family settled in Haran. Abram was 75 when he left the city and continued toward Canaan with Sarai and Lot."
        },
        references: ["Gen 11:31", "Gen 12:4"],
        ranges: { "Gen 12:4": [5, 5] }
      },
      {
        id: "adf74d4",
        text: {
          sv: "Vid Mores terebint i trakten av Shekem lovade Herren att ge landet åt Abrams efterkommande. Där byggde Abram ett altare.",
          en: "At the oak of Moreh near Shechem, the Lord promised to give the land to Abram’s descendants. Abram built an altar there."
        },
        references: ["Gen 12:6"],
        ranges: { "Gen 12:6": [7, 7] }
      },
      {
        id: "a64f355",
        text: {
          sv: "Abram slog upp sitt tält mellan Betel och Ai, öster om Betel. Där byggde han ett altare innan han fortsatte söderut.",
          en: "Abram pitched his tent east of Bethel, between Bethel and Ai. He built an altar there before continuing south toward the Negeb."
        },
        references: ["Gen 12:8"],
        ranges: { "Gen 12:8": [9, 9] }
      },
      {
        id: "af301ca",
        text: {
          sv: "Hungersnöden fick Abram att söka sig till Egypten. På vägen tillbaka färdades han genom Negev till den gamla lägerplatsen mellan Betel och Ai.",
          en: "Famine drove Abram to Egypt. On his return he traveled through the Negeb to his former campsite between Bethel and Ai."
        },
        references: ["Gen 12:10", "Gen 13:1"],
        ranges: { "Gen 13:1": [3, 3] }
      },
      {
        id: "a85151a",
        text: {
          sv: "Abram flyttade sina tält till Mamres terebintlund vid Hebron. Där bosatte han sig och byggde ännu ett altare åt Herren.",
          en: "Abram moved his tents to the oaks of Mamre near Hebron. There he settled and built another altar to the Lord."
        },
        references: ["Gen 13:18"]
      },
      {
        id: "a3f5814",
        text: {
          sv: "Längre fram i berättelsen drog Abraham åter söderut till Negev. Han bodde en tid i Gerar, där Abimelek var kung.",
          en: "Later in the story, Abraham traveled south again to the Negeb. He spent some time in Gerar, where Abimelech was king."
        },
        references: ["Gen 20:1"],
        ranges: { "Gen 20:1": [2, 2] }
      },
      {
        id: "a075d61",
        text: {
          sv: "Abraham och Abimelek slöt förbund vid Beer-Sheba. Där planterade Abraham en tamarisk och åkallade Herrens namn.",
          en: "Abraham and Abimelech made a covenant at Beersheba. Abraham planted a tamarisk tree there and called on the name of the Lord."
        },
        references: ["Gen 21:31"],
        ranges: { "Gen 21:31": [33, 33] }
      }
    ]
  },
  exodus_route: {
    kind: "journey",
    title: { sv: "Uttåget och ökenvandringen", en: "Exodus and wilderness" },
    description: {
      sv: "Följ israeliterna från Egypten till Sinai och vidare till Moab med Mose. Med Josua går de över Jordan till Gilgal och Jeriko. Guiden visar ett urval av platserna. I 4 Mos 33 finns en längre lista över lägerplatserna.",
      en: "Follow the Israelites with Moses from Egypt to Sinai and on to Moab. With Joshua they cross the Jordan to Gilgal and Jericho. This guide selects a few stages. Numbers 33 gives a longer list of camps."
    },
    stops: [
      {
        id: "a079b21",
        text: {
          sv: "Dagen efter påskhögtiden bröt israeliterna upp från Raamses och gav sig av mot Suckot. De hade tvingats lämna Egypten så hastigt att degen inte hunnit jäsa.",
          en: "The day after the Passover, the Israelites left Rameses for Succoth. They had been driven out of Egypt so quickly that their dough had no time to rise."
        },
        references: ["Ex 12:37", "Num 33:3"],
        ranges: { "Ex 12:37": [39, 39] }
      },
      {
        id: "aa28709",
        text: {
          sv: "Från lägret i Suckot fortsatte folket till Etam vid öknens kant. Herren ledde dem i en molnpelare på dagen och en eldpelare på natten. Senare gick de genom havet och kom via Mara till Elim.",
          en: "From their camp at Succoth the people went to Etham at the edge of the wilderness. The Lord led them by a pillar of cloud by day and fire by night. Later they passed through the sea and traveled by way of Marah to Elim."
        },
        references: ["Ex 13:20", "Num 33:5"],
        ranges: { "Ex 13:20": [22, 22], "Num 33:5": [9, 9] }
      },
      {
        id: "a05ebb7",
        text: {
          sv: "Efter flera lägerbyten kom folket till Refidim. Där fanns inget vatten att dricka. På Herrens befallning slog Mose med sin stav på klippan vid Horeb så att vatten kom fram. I Refidim ledde Josua sedan striden mot Amalek.",
          en: "Several camps later the people reached Rephidim and found no drinking water. At the Lord’s command Moses struck the rock at Horeb with his staff, and water came out. Joshua then led the fight against Amalek at Rephidim."
        },
        references: ["Ex 17:1", "Num 33:14"],
        ranges: { "Ex 17:1": [13, 13], "Num 33:14": [15, 15] }
      },
      {
        id: "ae50cf1",
        text: {
          sv: "Från Refidim kom israeliterna till Sinai öken när den tredje månaden efter uttåget började. De slog läger mitt emot berget. Mose gick upp till Gud och fick ett budskap till folket om förbundet.",
          en: "At the start of the third month after leaving Egypt, the Israelites came from Rephidim to the wilderness of Sinai. They camped facing the mountain. Moses went up to God and received a message for the people about the covenant."
        },
        references: ["Ex 19:1"],
        ranges: { "Ex 19:1": [6, 6] }
      },
      {
        id: "abfba2a",
        text: {
          sv: "Andra Moseboken berättar att berget täcktes av rök när Herren steg ner i eld. Han kallade Mose upp till toppen. Längre fram berättas hur Gud gav Mose två stentavlor på Sinai berg.",
          en: "Exodus describes smoke covering the mountain as the Lord descended in fire. He called Moses up to the summit. Later in the account, God gave Moses two stone tablets on Mount Sinai."
        },
        references: ["Ex 19:18", "Ex 31:18"],
        ranges: { "Ex 19:18": [20, 20] }
      },
      {
        id: "ac2cef0",
        name: { sv: "Kadesh", en: "Kadesh" },
        text: {
          sv: "I Kadesh i öknen Paran berättade spejarna vad de sett i Kanaan. Senare nämns Kadesh i öknen Zin. Där dog Mirjam. Vid Meribas vatten slog Mose två gånger på klippan trots att Herren hade sagt åt honom och Aron att tala till den.",
          en: "At Kadesh in the wilderness of Paran the scouts reported what they had seen in Canaan. Later, Numbers places Kadesh in the wilderness of Zin. Miriam died there. At the waters of Meribah, Moses struck the rock twice, though the Lord had told him and Aaron to speak to it."
        },
        references: ["Num 13:26", "Num 20:1", "Num 33:36"],
        ranges: { "Num 13:26": [33, 34], "Num 20:1": [13, 13], "Num 33:36": [49, 49] }
      },
      {
        id: "afd9259",
        text: {
          sv: "Från Moabs hedar gick Mose upp på berget Nebo, till toppen av Pisga mitt emot Jeriko. Herren visade honom landet som han hade lovat Abraham, Isak och Jakob. Mose dog i Moab utan att gå över Jordan. Josua tog över som ledare.",
          en: "Moses climbed from the plains of Moab to Mount Nebo, to the top of Pisgah opposite Jericho. The Lord showed him the land promised to Abraham, Isaac and Jacob. Moses died in Moab without crossing the Jordan. Joshua took over as leader."
        },
        references: ["Deut 34:1"],
        ranges: { "Deut 34:1": [9, 9] }
      },
      {
        id: "ab94aea",
        text: {
          sv: "Under Josuas ledning gick israeliterna över Jordan på torr mark och slog läger i Gilgal öster om Jeriko. Där ställde Josua upp tolv stenar från floden till minne av övergången. Här firade folket påsk och började äta av landets skörd.",
          en: "Under Joshua the Israelites crossed the Jordan on dry ground and camped at Gilgal east of Jericho. Joshua set up twelve stones from the river to commemorate the crossing. Here the people kept the Passover and began to eat the produce of the land."
        },
        references: ["Josh 4:19", "Josh 5:10"],
        ranges: { "Josh 4:19": [24, 24], "Josh 5:10": [12, 12] }
      },
      {
        id: "a231f80",
        text: {
          sv: "Enligt Josuas bok skulle krigarna tåga runt Jeriko en gång om dagen i sex dagar och sju gånger den sjunde dagen. När basunerna ljöd och folket höjde sitt härskri föll muren. Israeliterna intog staden men skonade Rahab och hennes familj eftersom hon hade gömt spejarna.",
          en: "In the book of Joshua, the fighting men were to march around Jericho once a day for six days and seven times on the seventh. When the trumpets sounded and the people shouted, the wall fell. The Israelites took the city but spared Rahab and her family because she had hidden the spies."
        },
        references: ["Josh 6:1", "Josh 6:20"],
        ranges: { "Josh 6:1": [5, 5], "Josh 6:20": [25, 25] }
      }
    ]
  },
  kingdom_route: {
    kind: "collection",
    title: { sv: "Det delade riket", en: "The divided kingdom" },
    description: {
      sv: "Efter Salomos död delades riket. Utforska befästa städer i Juda, kungasäten och helgedomar i Israel och en profets möte med grannriket Aram.",
      en: "The kingdom split after Solomon’s death. Explore fortified towns in Judah, royal cities and shrines in Israel, and a prophet’s visit to neighboring Syria."
    },
    stops: [
      {
        id: "adf74d4",
        text: {
          sv: "I Shekem bad folket Rehabeam att lätta på de tunga arbetsbördorna. När han vägrade vände de honom ryggen. Senare befäste Jerobeam staden.",
          en: "At Shechem the people asked Rehoboam to ease the burden of their labor. When he refused, they rejected him. Jeroboam later fortified the city."
        },
        references: ["1 Kgs 12:1", "1 Kgs 12:25"],
        ranges: { "1 Kgs 12:1": [17, 17] }
      },
      {
        id: "a15257a",
        text: {
          sv: "Rehabeam flydde till Jerusalem och samlade en här för att vinna tillbaka riket. På Herrens befallning vände hären hem utan strid.",
          en: "Rehoboam fled to Jerusalem and raised an army to regain the kingdom. At the Lord’s command the troops went home without fighting."
        },
        references: ["1 Kgs 12:18"],
        ranges: { "1 Kgs 12:18": [24, 24] }
      },
      {
        id: "a112427",
        text: {
          sv: "Betlehem står först i Krönikeböckernas lista över de städer som Rehabeam befäste för att försvara Juda.",
          en: "Bethlehem heads the list in Chronicles of towns Rehoboam fortified to defend Judah."
        },
        references: ["2 Chr 11:6"],
        ranges: { "2 Chr 11:6": [10, 10] }
      },
      {
        id: "a85151a",
        text: {
          sv: "Längre söderut låg Hebron. Staden avslutar listan över Rehabeams befästa städer. Där satte han in befälhavare och lade upp förråd.",
          en: "Farther south, Hebron closes the list of Rehoboam’s fortified towns. He stationed commanders in the towns and stocked them with supplies."
        },
        references: ["2 Chr 11:10"],
        ranges: { "2 Chr 11:10": [12, 12] }
      },
      {
        id: "a64f355",
        text: {
          sv: "Jerobeam ställde upp en av sina två guldkalvar i Betel. Där ordnade han också en högtid som liknade den i Juda.",
          en: "Jeroboam set up one of his two golden calves at Bethel. He also established a festival there like the one in Judah."
        },
        references: ["1 Kgs 12:29"],
        ranges: { "1 Kgs 12:29": [32, 32] }
      },
      {
        id: "a513646",
        text: {
          sv: "Den andra guldkalven ställde Jerobeam i Dan. Första Kungaboken berättar att folk färdades ända hit för att tillbe.",
          en: "Jeroboam placed the other golden calf at Dan. The account in 1 Kings describes people traveling all the way here to worship."
        },
        references: ["1 Kgs 12:29"],
        ranges: { "1 Kgs 12:29": [30, 30] }
      },
      {
        id: "a80d317",
        text: {
          sv: "Innan Omri byggde Samaria regerade han i sex år från Tirsa. Redan Basha hade haft sitt kungasäte här.",
          en: "Before building Samaria, Omri ruled from Tirzah for six years. Baasha had also ruled Israel from here."
        },
        references: ["1 Kgs 15:33", "1 Kgs 16:23"]
      },
      {
        id: "a041bb3",
        text: {
          sv: "Omri köpte ett berg av Shemer och byggde en stad där. Han kallade staden Samaria efter den tidigare ägaren.",
          en: "Omri bought a hill from Shemer and built a city on it. He named the city Samaria after the previous owner."
        },
        references: ["1 Kgs 16:24"]
      },
      {
        id: "a3e21c6",
        text: {
          sv: "På berget Karmel utmanade Elia Baals profeter. Inför det samlade folket bad han Herren att svara med eld.",
          en: "On Mount Carmel, Elijah challenged the prophets of Baal. Before the assembled people he called on the Lord to answer by fire."
        },
        references: ["1 Kgs 18:20"],
        ranges: { "1 Kgs 18:20": [39, 39] }
      },
      {
        id: "a69c1d4",
        text: {
          sv: "När Elisha kom till Damaskus låg Arams kung Ben-Hadad sjuk. Kungen skickade Hasael till profeten för att fråga om han skulle bli frisk.",
          en: "When Elisha arrived in Damascus, Ben-hadad, king of Syria, was ill. The king sent Hazael to ask the prophet whether he would recover."
        },
        references: ["2 Kgs 8:7"],
        ranges: { "2 Kgs 8:7": [9, 9] }
      }
    ]
  },
  exile_route: {
    kind: "collection",
    title: { sv: "Exilen och stormakterna", en: "Exile and empires" },
    description: {
      sv: "Här möts flera berättelser om livet långt från Jerusalem. Kungaböckerna skildrar fångenskapen i Babel, Hesekiel berättar om de bortförda vid Kebar och Ester och Nehemja för oss till det persiska hovet.",
      en: "Several stories unfold far from Jerusalem. Kings describes the deportation to Babylon, Ezekiel speaks from among the exiles by the Chebar, and Esther and Nehemiah take us to the Persian court."
    },
    stops: [
      {
        id: "a15257a",
        text: {
          sv: "Kung Jojakin gav upp när Jerusalem belägrades. Han, hans familj och många andra fördes till Babel.",
          en: "King Jehoiachin surrendered during the siege of Jerusalem. He, his family and many others were taken to Babylon."
        },
        references: ["2 Kgs 24:10", "2 Kgs 24:14"],
        ranges: { "2 Kgs 24:10": [12, 12], "2 Kgs 24:14": [15, 15] }
      },
      {
        id: "a217d18",
        text: {
          sv: "Bland dem som den babyloniske kungen förde till Babel fanns också soldater, hantverkare och smeder från Juda.",
          en: "The Babylonian king also brought soldiers, craftsmen and smiths from Judah into exile in Babylon."
        },
        references: ["2 Kgs 24:15"],
        ranges: { "2 Kgs 24:15": [16, 16] }
      },
      {
        id: "a3d2f0a",
        text: {
          sv: "Prästen Hesekiel berättar hur han fick se syner från Gud när han var bland de bortförda vid floden Kebar.",
          en: "Ezekiel, a priest, describes seeing visions of God while he was among the exiles by the Chebar canal."
        },
        references: ["Ezek 1:1"],
        ranges: { "Ezek 1:1": [3, 3] }
      },
      {
        id: "a033b84",
        text: {
          sv: "Esters bok börjar vid kung Ahasveros hov i Susas borg. I samma borg fick Nehemja senare höra att Jerusalems mur låg i ruiner.",
          en: "Esther opens at the court of King Ahasuerus in the citadel of Susa. In that same citadel Nehemiah later heard that Jerusalem’s wall lay in ruins."
        },
        references: ["Est 1:2", "Neh 1:1"],
        ranges: { "Neh 1:1": [3, 3] }
      }
    ]
  },
  jesus_galilee_route: {
    kind: "collection",
    title: { sv: "Jesus i Galileen", en: "Jesus in Galilee" },
    description: {
      sv: "Möt Jesus på sju platser i Galileen och runt Galileiska sjön, från synagogan i Nasaret till fiskebåtarna vid stranden. Berättelserna kommer från alla fyra evangelierna.",
      en: "Explore seven places in the four Gospels, from the synagogue in Nazareth to the fishing boats on the Sea of Galilee. Each scene belongs to its own Gospel account."
    },
    stops: [
      {
        id: "af5884f",
        text: {
          sv: "I Nasaret, där Jesus hade vuxit upp, gick han till synagogan på sabbaten. Lukas berättar hur han läste ur Jesajas bokrulle.",
          en: "In Nazareth, where he grew up, Jesus went to the synagogue on the Sabbath. Luke describes him reading from the scroll of Isaiah."
        },
        references: ["Luke 4:16"],
        ranges: { "Luke 4:16": [21, 21] }
      },
      {
        id: "a031bda",
        text: {
          sv: "När vinet tog slut vid ett bröllop i Kana förvandlade Jesus vatten till vin. Johannes kallar det Jesu första tecken.",
          en: "When the wine ran out at a wedding in Cana, Jesus turned water into wine. John calls this the first of Jesus’ signs."
        },
        references: ["John 2:1"],
        ranges: { "John 2:1": [11, 11] }
      },
      {
        id: "af2161c",
        text: {
          sv: "Matteus berättar att Jesus lämnade Nasaret och bosatte sig i Kapernaum vid sjön. Johannes beskriver ett kort besök här efter bröllopet i Kana.",
          en: "Matthew says Jesus left Nazareth to live in Capernaum by the lake. John describes a short stay here after the wedding in Cana."
        },
        references: ["Matt 4:13", "John 2:12"]
      },
      {
        id: "a562fcc",
        text: {
          sv: "Vid Galileiska sjön kallade Jesus två brödrapar att följa honom. Simon Petrus och Andreas lämnade sina nät. Jakob och Johannes lämnade båten och sin far.",
          en: "By the Sea of Galilee, Jesus called two pairs of brothers to follow him. Simon Peter and Andrew left their nets. James and John left their boat and their father."
        },
        references: ["Matt 4:18"],
        ranges: { "Matt 4:18": [22, 22] }
      },
      {
        id: "aee679c",
        text: {
          sv: "Vid stadsporten i Nain mötte Jesus en änka som hade förlorat sin ende son. Lukas berättar hur Jesus väckte honom till liv och gav honom tillbaka till hans mor.",
          en: "At the gate of Nain, Jesus met a widow who had lost her only son. Luke recounts how Jesus raised him from the dead and gave him back to his mother."
        },
        references: ["Luke 7:11"],
        ranges: { "Luke 7:11": [17, 17] }
      },
      {
        id: "a7de69e",
        text: {
          sv: "När Jesus och lärjungarna lade till vid Gennesaret kände folk genast igen honom. Från hela trakten kom människor bärande på sjuka.",
          en: "When Jesus and the disciples landed at Gennesaret, people recognized him at once. They came from across the district carrying the sick on mats."
        },
        references: ["Mark 6:53"],
        ranges: { "Mark 6:53": [56, 56] }
      },
      {
        id: "a9fc13a",
        text: {
          sv: "I Betsaida förde några en blind man till Jesus. Markus berättar att Jesus tog honom vid handen och ledde honom ut ur byn. Där fick mannen synen tillbaka.",
          en: "At Bethsaida, people brought a blind man to Jesus. Mark relates how Jesus took him by the hand and led him outside the village, where his sight was restored."
        },
        references: ["Mark 8:22"],
        ranges: { "Mark 8:22": [26, 26] }
      }
    ]
  },
  jesus_final_route: {
    kind: "journey",
    title: { sv: "På väg mot Jerusalem", en: "Toward Jerusalem" },
    description: {
      sv: "Följ Jesu väg från Galileen till Jerusalem i Markusevangeliet. Betania, Betfage och Olivberget hör till samma scen när Jesus närmar sig staden.",
      en: "Follow Jesus from Galilee to Jerusalem in Mark’s Gospel. Bethany, Bethphage and the Mount of Olives belong to a single scene on the approach to the city."
    },
    stops: [
      {
        id: "af2161c",
        text: {
          sv: "Efter vandringen genom Galileen kom Jesus och lärjungarna till Kapernaum. Därifrån gick Jesus vidare på andra sidan Jordan till Judeens område.",
          en: "After traveling through Galilee, Jesus and the disciples came to Capernaum. From there he continued to the region of Judea and beyond the Jordan."
        },
        references: ["Mark 9:33", "Mark 10:1"]
      },
      {
        id: "aaf03fa",
        text: {
          sv: "När Jesus lämnade Jeriko ropade den blinde tiggaren Bartimeus på honom. Han fick synen tillbaka och följde Jesus på vägen.",
          en: "As Jesus was leaving Jericho, a blind beggar named Bartimaeus called out to him. He regained his sight and followed Jesus along the road."
        },
        references: ["Mark 10:46"],
        ranges: { "Mark 10:46": [52, 52] }
      },
      {
        id: "a4f35bc",
        text: {
          sv: "Markus nämner Betania när Jesus närmar sig Jerusalem. Senare samma dag gick Jesus och de tolv ut från staden till Betania.",
          en: "Mark names Bethany as Jesus approaches Jerusalem. Later that day Jesus and the Twelve left the city for Bethany."
        },
        references: ["Mark 11:1", "Mark 11:11"]
      },
      {
        id: "abff59d",
        text: {
          sv: "Nära Betfage och Betania skickade Jesus två lärjungar för att hämta ett åsneföl. Markus ger inget namn på byn där de hittade fölet.",
          en: "Near Bethphage and Bethany, Jesus sent two disciples to fetch a colt. Mark leaves the village where they found it unnamed."
        },
        references: ["Mark 11:1"],
        ranges: { "Mark 11:1": [7, 7] }
      },
      {
        id: "ac2c4c5",
        text: {
          sv: "Vid Olivberget närmade sig Jesus Jerusalem. Markus berättar hur människor bredde ut mantlar och lade kvistar på vägen framför honom.",
          en: "The Mount of Olives marks the approach to Jerusalem. Mark goes on to describe people spreading cloaks and leafy branches on the road."
        },
        references: ["Mark 11:1"],
        ranges: { "Mark 11:1": [10, 10] }
      },
      {
        id: "a15257a",
        text: {
          sv: "I Jerusalem gick Jesus in på tempelplatsen och såg sig omkring. Det var redan sent när han lämnade staden med de tolv.",
          en: "In Jerusalem, Jesus entered the temple and looked around. It was already late when he left the city with the Twelve."
        },
        references: ["Mark 11:11"]
      }
    ]
  },
  peter_coast_route: {
    kind: "journey",
    title: { sv: "Petrus vid kusten", en: "Peter and the coast" },
    description: {
      sv: "Följ Petrus i Apostlagärningarna 9–11 från Lydda via Joppe till officeren Cornelius i Caesarea. I Jerusalem fick Petrus förklara vad som hänt vid kusten.",
      en: "Follow Peter in Acts 9–11 from Lydda through Joppa to the centurion Cornelius in Caesarea. In Jerusalem Peter had to explain what had happened on the coast."
    },
    stops: [
      {
        id: "a2c5cc7",
        name: { sv: "Lydda (Lod)", en: "Lydda (Lod)" },
        text: {
          sv: "När Petrus besökte de troende i Lydda träffade han Eneas. Han hade legat förlamad i åtta år men reste sig när Petrus talade till honom.",
          en: "Visiting the believers in Lydda, Peter met Aeneas. He had been bedridden for eight years with paralysis but got up when Peter spoke to him."
        },
        references: ["Acts 9:32"],
        ranges: { "Acts 9:32": [35, 35] }
      },
      {
        id: "ae023a9",
        text: {
          sv: "När Tabita dog skickade lärjungarna i Joppe bud efter Petrus i Lydda. Petrus kom dit och bad, och Tabita öppnade ögonen och satte sig upp.",
          en: "When Tabitha died, the disciples in Joppa sent for Peter in nearby Lydda. Peter came and prayed, and Tabitha opened her eyes and sat up."
        },
        references: ["Acts 9:36"],
        ranges: { "Acts 9:36": [43, 43] }
      },
      {
        id: "a58735e",
        text: {
          sv: "Cornelius samlade släkt och vänner i sitt hem i Caesarea. Medan Petrus talade fick de som lyssnade ta emot den helige Ande.",
          en: "Cornelius gathered relatives and friends at his home in Caesarea. While Peter was speaking, the Holy Spirit came upon those listening."
        },
        references: ["Acts 10:24"],
        ranges: { "Acts 10:24": [48, 48] }
      },
      {
        id: "a15257a",
        text: {
          sv: "I Jerusalem fick Petrus kritik för att han hade ätit med oomskurna män. Han berättade hur Gud hade gett dem samma gåva som lärjungarna fått.",
          en: "In Jerusalem, Peter faced criticism for eating with uncircumcised men. He explained how God had given them the same gift the disciples had received."
        },
        references: ["Acts 11:2"],
        ranges: { "Acts 11:2": [18, 18] }
      }
    ]
  },
  coast_route: {
    kind: "collection",
    title: { sv: "Evangeliet längs kusten", en: "Gospel along the coast" },
    description: {
      sv: "Apostlagärningarna berättar om möten på vägarna och i hamnstäderna vid Medelhavet. Här finns platser från Filippus, Petrus och Paulus resor och från berättelsen om församlingen i Antiokia.",
      en: "Discover encounters along the roads and in the ports of the Mediterranean in Acts. These places come from the travels of Philip, Peter and Paul and the story of the church in Antioch."
    },
    stops: [
      {
        id: "aa8edd2",
        text: {
          sv: "Filippus mötte en etiopisk hovman på vägen från Jerusalem mot Gaza. Om Filippus sedan gick in i staden framgår inte.",
          en: "Philip met an Ethiopian official on the road from Jerusalem toward Gaza. The account leaves open whether Philip entered the city."
        },
        references: ["Acts 8:26"],
        ranges: { "Acts 8:26": [39, 39] }
      },
      {
        id: "a30c937",
        name: { sv: "Ashdod", en: "Azotus (Ashdod)" },
        text: {
          sv: "Efter mötet med hovmannen kom Filippus till Ashdod. Han fortsatte sedan från stad till stad och förkunnade evangeliet ända till Caesarea.",
          en: "After meeting the official, Philip found himself at Azotus. He went on preaching the gospel from town to town until he reached Caesarea."
        },
        references: ["Acts 8:40"]
      },
      {
        id: "ae023a9",
        text: {
          sv: "I Joppe bodde Petrus hos garvaren Simon, som hade sitt hus vid havet. Dit skickade Cornelius sina budbärare.",
          en: "In Joppa, Peter stayed with Simon the tanner in a house by the sea. Cornelius sent his messengers there."
        },
        references: ["Acts 9:43", "Acts 10:5"],
        ranges: { "Acts 10:5": [8, 8] }
      },
      {
        id: "a58735e",
        text: {
          sv: "Filippus kom till Caesarea, där Cornelius senare tog emot Petrus. När Paulus och hans följeslagare kom till staden bodde de hos Filippus.",
          en: "Several stories converge in Caesarea. Philip reached the city, Cornelius welcomed Peter here, and Paul and his companions later stayed with Philip."
        },
        references: ["Acts 8:40", "Acts 10:24", "Acts 21:8"]
      },
      {
        id: "ae41ab4",
        name: { sv: "Antiokia i Syrien", en: "Syrian Antioch" },
        text: {
          sv: "Efter förföljelsen i samband med Stefanus död nådde några av de troende Antiokia inne i landet. Där förkunnade män från Cypern och Kyrene evangeliet om Jesus.",
          en: "Believers scattered by the persecution over Stephen reached the inland city of Antioch. There men from Cyprus and Cyrene preached the good news about Jesus."
        },
        references: ["Acts 11:19"],
        ranges: { "Acts 11:19": [21, 21] }
      },
      {
        id: "a160272",
        text: {
          sv: "På väg mot Jerusalem gick Paulus och hans följeslagare i land i Tyrus, där lasten skulle lossas. De stannade en vecka hos lärjungarna.",
          en: "On the way to Jerusalem, Paul and his companions landed at Tyre, where the ship was to unload its cargo. They spent a week with the disciples."
        },
        references: ["Acts 21:3"],
        ranges: { "Acts 21:3": [6, 6] }
      },
      {
        id: "abc2af0",
        text: {
          sv: "Från Tyrus seglade Paulus och hans följeslagare till Ptolemais. Där stannade de en dag hos de troende innan de fortsatte till Caesarea.",
          en: "From Tyre, Paul and his companions sailed to Ptolemais. They stayed with the believers for a day before going on to Caesarea."
        },
        references: ["Acts 21:7"],
        ranges: { "Acts 21:7": [8, 8] }
      }
    ]
  },
  paul_levant_route: {
    kind: "journey",
    title: { sv: "Paulus i östra Medelhavsområdet", en: "Paul in the Levant" },
    description: {
      sv: "Följ Paulus under hans första år som kristen, från Damaskus till Antiokia. I de här avsnitten i Apostlagärningarna 9 och 11 kallas han Saulus.",
      en: "Follow Paul in his early years as a Christian, from Damascus to Antioch. These episodes in Acts 9 and 11 use the name Saul."
    },
    stops: [
      {
        id: "a69c1d4",
        text: {
          sv: "När Saulus närmade sig Damaskus omgavs han av ett ljus och hörde Jesu röst. Han kunde inte se, så hans följeslagare ledde honom in i staden.",
          en: "As Saul approached Damascus, a light flashed around him and he heard Jesus’ voice. Unable to see, he had to be led into the city."
        },
        references: ["Acts 9:3"],
        ranges: { "Acts 9:3": [8, 8] }
      },
      {
        id: "a15257a",
        text: {
          sv: "Lärjungarna i Jerusalem var rädda för Saulus. Barnabas tog med honom till apostlarna och berättade om hans möte med Jesus på vägen.",
          en: "The disciples in Jerusalem were afraid of Saul. Barnabas took him to the apostles and told them about his encounter with Jesus on the road."
        },
        references: ["Acts 9:26"],
        ranges: { "Acts 9:26": [29, 29] }
      },
      {
        id: "a58735e",
        text: {
          sv: "När Saulus liv var i fara i Jerusalem förde de troende honom till Caesarea vid kusten. Därifrån skickade de honom vidare till Tarsus.",
          en: "When Saul’s life was threatened in Jerusalem, the believers brought him down to Caesarea on the coast. From there they sent him to Tarsus."
        },
        references: ["Acts 9:30"]
      },
      {
        id: "a666ea0",
        text: {
          sv: "Senare reste Barnabas till Tarsus för att söka upp Saulus. Han fann honom och tog med honom till Antiokia.",
          en: "Later, Barnabas went to Tarsus to look for Saul. When he found him, he brought him to Antioch."
        },
        references: ["Acts 11:25"],
        ranges: { "Acts 11:25": [26, 26] }
      },
      {
        id: "ae41ab4",
        name: { sv: "Antiokia i Syrien", en: "Syrian Antioch" },
        text: {
          sv: "Barnabas och Saulus undervisade tillsammans i församlingen under ett helt år. Det var i Antiokia som lärjungarna först kallades kristna.",
          en: "Barnabas and Saul taught together in the church for a whole year. Antioch was where the disciples were first called Christians."
        },
        references: ["Acts 11:26"]
      }
    ]
  },
  aegean_route: {
    kind: "journey",
    title: { sv: "Från Antiokia till Antiokia", en: "From Antioch to Antioch" },
    description: {
      sv: "I Apostlagärningarna 13 börjar Paulus första missionsresa. Följ Barnabas och Paulus från Antiokia i Syrien över Cypern till staden med samma namn i Pisidien.",
      en: "Acts 13 opens Paul’s first missionary journey. Follow Barnabas and Paul from Antioch in Syria across Cyprus to the city of the same name in Pisidia."
    },
    stops: [
      {
        id: "ae41ab4",
        name: { sv: "Antiokia i Syrien", en: "Syrian Antioch" },
        text: {
          sv: "I församlingen i Antiokia kallade den helige Ande Barnabas och Saulus till en särskild uppgift. Efter fasta och bön sändes de ut.",
          en: "In the church at Antioch, the Holy Spirit called Barnabas and Saul to a particular task. They were sent out after fasting and prayer."
        },
        references: ["Acts 13:1"],
        ranges: { "Acts 13:1": [3, 3] }
      },
      {
        id: "a6d306d",
        text: {
          sv: "Barnabas och Saulus tog sig ner till hamnstaden Seleucia. Därifrån seglade de till Cypern.",
          en: "Barnabas and Saul went down to the port of Seleucia. From there they sailed to Cyprus."
        },
        references: ["Acts 13:4"]
      },
      {
        id: "afa863b",
        text: {
          sv: "I Salamis på Cypern förkunnade Barnabas och Saulus Guds ord i synagogorna. Johannes följde med som medhjälpare.",
          en: "At Salamis on Cyprus, Barnabas and Saul preached the word of God in the synagogues. John traveled with them as their helper."
        },
        references: ["Acts 13:5"]
      },
      {
        id: "a314765",
        text: {
          sv: "Efter färden över ön mötte de ståthållaren Sergius Paulus i Pafos. Här får vi veta att Saulus också kallades Paulus.",
          en: "After crossing the island they met the proconsul Sergius Paulus in Paphos. Here Acts explains that Saul was also called Paul."
        },
        references: ["Acts 13:6"],
        ranges: { "Acts 13:6": [12, 12] }
      },
      {
        id: "aff04b8",
        text: {
          sv: "Från Pafos seglade Paulus och hans följeslagare till Perge i Pamfylien. Där lämnade Johannes dem och återvände till Jerusalem.",
          en: "Paul and his companions sailed from Paphos to Perga in Pamphylia. There John left them and returned to Jerusalem."
        },
        references: ["Acts 13:13"]
      },
      {
        id: "a6c704a",
        name: { sv: "Antiokia i Pisidien", en: "Pisidian Antioch" },
        text: {
          sv: "Från Perge fortsatte de inåt landet till ett annat Antiokia, det i Pisidien. På sabbaten gick de till synagogan.",
          en: "From Perga they continued inland to another Antioch, this one in Pisidia. On the Sabbath they went to the synagogue."
        },
        references: ["Acts 13:14"]
      }
    ]
  }
};
