/* Navidad del Concello de Lugo 2026-27 («Un Nadal para todos») en la Agenda Cultural (Marta, 3-dic).
   Va aparte de agenda.js para que las puestas al día de los lunes y jueves no lo borren.
   Fuente: programa oficial del Concello (unnadalparatodos.com, PDF actualizado el 1-dic-2026).
   Solo actos abiertos al público. Lo que ya pasó desaparece solo. Todo se deja de ver tras el 7 de enero. */
(function(){
const TEL = {tel:"010", tel2:"982 297 350"};
const INS = ["Gratis · Inscripción previa en la web del Concello (solo empadronados en Lugo)", "De balde · Inscrición previa na web do Concello (só empadroados en Lugo)"];
const ENT = ["Con entrada", "Con entrada"];
const GRA = ["Gratis", "De balde"];
const HPC = ["Hora por confirmar", "Hora por confirmar"];
const FAB = ["Fábrica da Luz (Coliving Artístico Municipal)", "Fábrica da Luz (Coliving Artístico Municipal)"];
const ORX = ["Espazo Orixe (Coliving Artístico Municipal)", "Espazo Orixe (Coliving Artístico Municipal)"];
const FUX = ["Auditorio Fuxan os Ventos"], GUS = ["Auditorio Gustavo Freire"], VC = ["O Vello Cárcere"], MM = ["Mercado Municipal"], PM = ["Praza Maior"];
const L = (x, y) => [x, y || x];
// a(día, hora, [castellano, galego], sitio, nota)
const a = (d, h, t, l, n) => ({d, h: Array.isArray(h) ? h[0] : h, hgl: Array.isArray(h) ? h[1] : undefined, t: t[0], tgl: t[1], l: l[0], lgl: l[1] || l[0], nota: n && n[0], notagl: n && n[1], nv: 1});
// Mercado de Nadal: un recuadro por día con todo lo de ese día. [hora, castellano, galego]
const m = (d, ls) => ({d, h: "Todo el día", hgl: "Todo o día", t: "Mercado de Nadal", tgl: "Mercado de Nadal", l: "Praza Maior", lgl: "Praza Maior", ls, nv: 1, mer: 1});
const XO = ["11:00", "Juegos tradicionales", "Xogos tradicionais"], PO = ["11:30", "Poblado infantil", "Poboado infantil"], TR = ["11:00", "Hora tranquila: sin música y con luces fijas", "Hora tranquila: sen música e con luces fixas"], AS = ["16:30", "Espacio de las asociaciones", "Espazo das asociacións"];
const ob = (h, n) => [h, "Taller «" + n + "»", "Obradoiro «" + n + "»"];
const PN = ["18:00", "Papá Noel (hasta las 20:00)", "Papá Noel (ata as 20:00)"], PNC = ["18:00", "Papá Noel y chocolatada solidaria (hasta las 20:00)", "Papá Noel e chocolatada solidaria (ata as 20:00)"];
const AP = ["12:00", "Visita del Apalpador (hasta las 14:00)", "Visita do Apalpador (ata as 14:00)"];
const ER = ["18:00", "Emisario Real (hasta las 20:00)", "Emisario Real (ata as 20:00)"], ERC = ["18:00", "Emisario Real y chocolatada solidaria (hasta las 20:00)", "Emisario Real e chocolatada solidaria (ata as 20:00)"];
const DE = ["18:30", "Magia con el Mago Deimi", "Maxia co Mago Deimi"];
const co = (h, n) => [h, "Cuentacuentos «" + n + "»", "Contacontos «" + n + "»"];

window.AGENDA_NADAL = {
  desde: "2026-12-01", hasta: "2027-01-07",
  actos: [
  // ——— Mercado de Nadal (Praza Maior), día a día ———
  m("2026-12-04", [PO, ob("18:00", "Estampación natural")]),
  m("2026-12-05", [XO, ob("12:00", "Adornos reciclados"), ob("17:00", "Reno con pinzas"), PN]),
  m("2026-12-06", [XO, ob("12:00", "Portafotos"), ob("17:00", "Postais de Nadal"), PN, DE]),
  m("2026-12-07", [PO, ob("18:00", "Árbore de cartón"), PN]),
  m("2026-12-08", [XO, ob("12:00", "Grilanda de flores secas"), ob("17:00", "Marcapáxinas"), PNC, ["19:00", "Concierto de Miguel Cerqueira: versiones de Navidad", "Concerto de Miguel Cerqueira: versións de Nadal"]]),
  m("2026-12-09", [TR, AS, ob("18:00", "Árbore de piñas")]),
  m("2026-12-10", [PO, AS, ob("18:00", "Adornos de cartón"), co("19:15", "A viaxe do Apalpador")]),
  m("2026-12-11", [PO, AS, ob("18:00", "Galletas de Nadal")]),
  m("2026-12-12", [XO, ob("12:00", "Coroa de rolos de cartón"), co("18:00", "Rudolf, un reno especial"), PN]),
  m("2026-12-13", [XO, ob("12:00", "Marcapáxinas"), ob("17:00", "Coroa de rolos de cartón"), PN, DE]),
  m("2026-12-14", [PO, AS, ob("18:00", "Postais de Nadal")]),
  m("2026-12-15", [PO, AS, ob("18:00", "Reno con pinzas")]),
  m("2026-12-16", [TR, AS, ob("18:00", "Estampación natural")]),
  m("2026-12-17", [PO, AS, ob("18:00", "Adornos reciclados"), co("19:15", "A árbore do Nadal")]),
  m("2026-12-18", [PO, AS, ob("18:00", "Portafotos")]),
  m("2026-12-19", [XO, ob("12:00", "Árbore de cartón"), AP, PN]),
  m("2026-12-20", [ob("12:00", "Grilanda de flores secas"), AP, ob("17:00", "Galletas de Nadal"), PNC, ["18:30", "Teatro «Didi e o roubo do Nadal»", "Teatro «Didi e o roubo do Nadal»"]]),
  m("2026-12-21", [AP, AS, ob("18:00", "Árbore de piñas"), PN]),
  m("2026-12-22", [AP, ob("18:00", "Adornos de cartón"), PN]),
  m("2026-12-23", [TR, ob("12:00", "Galletas de Nadal"), AP, PN]),
  m("2026-12-24", [ob("12:00", "Coroa de rolos de cartón"), ["12:00", "Papá Noel (hasta las 14:00). Hoy solo abre por la mañana", "Papá Noel (ata as 14:00). Hoxe só abre pola mañá"]]),
  m("2026-12-26", [XO, ob("12:00", "Marcapáxinas"), ER]),
  m("2026-12-27", [XO, ob("12:00", "Postais de Nadal"), ob("17:00", "Adornos de cartón"), ERC]),
  m("2026-12-28", [ob("12:00", "Reno con pinzas"), AS, ER, co("19:00", "A historia do 4.º Rei Mago")]),
  m("2026-12-29", [ob("12:00", "Estampación natural"), ER, DE]),
  m("2026-12-30", [TR, ob("12:00", "Adornos reciclados"), ER, co("18:30", "Don Nevado e os copiños")]),
  m("2026-12-31", [ob("12:00", "Portafotos"), ["12:00", "Emisario Real (hasta las 14:00). Hoy solo abre por la mañana", "Emisario Real (ata as 14:00). Hoxe só abre pola mañá"]]),
  m("2027-01-02", [XO, ob("12:00", "Árbore de cartón"), ob("17:00", "Árbore de piñas"), ER, ["19:00", "Juan Emilio Padrón: versiones de Navidad", "Juan Emilio Padrón: versións de Nadal"]]),
  m("2027-01-03", [XO, ob("12:00", "Grilanda de flores secas"), ob("17:00", "Reno con pinzas"), ER]),
  m("2027-01-04", [TR, ob("12:00", "Árbore de piñas"), ER, DE]),
  m("2027-01-05", [ob("12:00", "Adornos de cartón"), ERC, ["", "Último día del mercado", "Último día do mercado"]]),

  // ——— Diciembre ———
  a("2026-12-04", "18:30", ["Encendido de las luces de Navidad", "Acendido das luces de Nadal"], PM, GRA),
  a("2026-12-04", "20:30", ["Concierto de Ünder y Diego Flaneur", "Concerto de Ünder e Diego Flaneur"], PM, GRA),
  a("2026-12-04", "20:30", ["Gala internacional de magia «Galicia Ilusiona»", "Gala internacional de maxia «Galicia Ilusiona»"], GUS, ENT),
  a("2026-12-04", "20:30", ["Great Straits (tributo a Dire Straits)", "Great Straits (tributo a Dire Straits)"], FUX, ENT),
  a("2026-12-05", "17:00", ["Musical infantil «Luli Pampín»", "Musical infantil «Luli Pampín»"], FUX, ENT),
  a("2026-12-05", "17:30", ["Árbol de los Deseos: inauguración con chocolate y música (se pueden colgar deseos hasta el 7 de enero)", "Árbore dos Desexos: inauguración con chocolate e música (pódense colgar desexos ata o 7 de xaneiro)"], L("Jardines del Coliving Artístico Municipal", "Xardíns do Coliving Artístico Municipal"), GRA),
  a("2026-12-06", "11:00", ["Curso «Téxtil festivo»: estampado con plantas en lino y caminos de mesa (hasta las 13:30)", "Curso «Téxtil festivo»: ecoimpresión con plantas en liño e camiños de mesa (ata as 13:30)"], ORX, INS),
  a("2026-12-06", "12:30", ["Curso «O menú esquecido»: cocina en directo, menú de fiesta lucense (hasta las 14:30)", "Curso «O menú esquecido»: cociña en directo, menú de festa lucense (ata as 14:30)"], FAB, INS),
  a("2026-12-06", "19:30", ["Cata «Harmonías a cegas»: vinos gallegos con pinchos, mayores de 18 (hasta las 20:45)", "Cata «Harmonías a cegas»: viños galegos con pinchos, maiores de 18 (ata as 20:45)"], FAB, INS),
  a("2026-12-07", "12:30", ["Curso «O menú esquecido»: cocina sin desperdicio (hasta las 14:30)", "Curso «O menú esquecido»: cociña sen desperdicio (ata as 14:30)"], FAB, INS),
  a("2026-12-07", "18:00", ["Taller «A mesa perfecta»: cócteles sin alcohol, batidos de invierno y cafés (hasta las 19:30)", "Obradoiro «A mesa perfecta»: cócteles sen alcol, batidos de inverno e cafés (ata as 19:30)"], FAB, INS),
  a("2026-12-08", "11:00", ["Curso «Téxtil festivo»: estampado con plantas y tintes naturales en servilletas (hasta las 13:30)", "Curso «Téxtil festivo»: ecoimpresión con plantas e tintes naturais en panos de mesa (ata as 13:30)"], ORX, INS),
  a("2026-12-08", "19:30", ["Concierto de Negri Heredia", "Concerto de Negri Heredia"], FUX, ENT),
  a("2026-12-09", "9:00", ["Aulas Abiertas de Navidad (niños de 4 a 11 años): inscripción en persona hasta el viernes 11, de 9:00 a 13:00", "Aulas Abertas de Nadal (nenos de 4 a 11 anos): inscrición en persoa ata o venres 11, de 9:00 a 13:00"], L("Centros de convivencia de Lamas de Prado, Maruja Mallo y A Milagrosa", "Centros de convivencia de Lamas de Prado, Maruja Mallo e A Milagrosa")),
  a("2026-12-11", "17:30", ["Curso «Alquimia da cera»: velas aromáticas de cera de soja (hasta las 19:30)", "Curso «Alquimia da cera»: candeas aromáticas de cera de soia (ata as 19:30)"], ORX, INS),
  a("2026-12-11", "21:00", ["Musical «Meigas, habelas hainas»", "Musical «Meigas, habelas hainas»"], FUX, ENT),
  a("2026-12-12", "11:00 y 12:30", ["Taller infantil «Mosaicos salvaxes» (de 4 a 12 años)", "Obradoiro infantil «Mosaicos salvaxes» (de 4 a 12 anos)"], MM, GRA),
  a("2026-12-12", "11:30", ["Curso «Alquimia da cera»: perfumes sólidos con flores secas (hasta las 13:30)", "Curso «Alquimia da cera»: perfumes sólidos con flores secas (ata as 13:30)"], ORX, INS),
  a("2026-12-12", "16:30", ["II Feria de Emprendimiento Infantil para el Comercio (hasta las 20:30)", "II Feira de Emprendemento Infantil para o Comercio (ata as 20:30)"], L("Praza de Abastos (planta baja)", "Praza de Abastos (planta baixa)"), GRA),
  a("2026-12-12", "18:00", ["Concentus Lucensis: «In Navitate Domini»", "Concentus Lucensis: «In Navitate Domini»"], L("Catedral de Lugo")),
  a("2026-12-12", "18:00", ["Taller «A mesa perfecta»: cómo organizar las compras y el menú de Navidad (hasta las 19:30)", "Obradoiro «A mesa perfecta»: como organizar as compras e o menú de Nadal (ata as 19:30)"], FAB, INS),
  a("2026-12-12", "20:00", ["Cata «Harmonías a cegas»: tintos gallegos y sabores de invierno, mayores de 18 (hasta las 21:15)", "Cata «Harmonías a cegas»: tintos galegos e sabores de inverno, maiores de 18 (ata as 21:15)"], FAB, INS),
  a("2026-12-13", "11:00", ["Curso «Coroa viva»: coronas para la puerta con ramas, musgo y piñas (hasta las 13:00)", "Curso «Coroa viva»: coroas para a porta con pólas, musgo e piñas (ata as 13:00)"], ORX, INS),
  a("2026-12-13", "12:30", ["Curso «O menú esquecido»: la cocina tradicional lucense de Navidad (hasta las 14:30)", "Curso «O menú esquecido»: a cociña tradicional lucense de Nadal (ata as 14:30)"], FAB, INS),
  {...a("2026-12-13", "16:00", ["Torneo de ajedrez de Navidad «Xaquedrum»", "Torneo de xadrez de Nadal «Xaquedrum»"], L("Museo Interactivo da Historia de Lugo (MIHL)")), tel: "657 974 937", tel2: undefined},
  a("2026-12-13", "18:00", ["Goyo Jiménez: «American forever»", "Goyo Jiménez: «American forever»"], FUX, ENT),
  a("2026-12-14", "19:30", ["Gala del Deporte", "Gala do Deporte"], FUX),
  a("2026-12-15", "16:30", ["Taller «Coroa de Nadal» (mayores de 60 años; reservar en vellocarcere@lugo.gal)", "Obradoiro «Coroa de Nadal» (maiores de 60 anos; reservar en vellocarcere@lugo.gal)"], VC),
  a("2026-12-15", "17:30", ["Taller de fanzine de Navidad (jóvenes y adultos; con reserva)", "Obradoiro de fanzine de Nadal (mozos e adultos; con reserva)"], VC),
  a("2026-12-15", "18:00", ["Diversiarte: mercadillo de asociaciones sociales (abre el 15 por la tarde; 16 y 17 todo el día)", "Diversiarte: mercadiño de asociacións sociais (abre o 15 pola tarde; 16 e 17 todo o día)"], L("Praza de Abastos (planta baja)", "Praza de Abastos (planta baixa)"), GRA),
  a("2026-12-16", "17:30", ["Taller infantil «Un burro moi enredado» (con reserva)", "Obradoiro infantil «Un burro moi enredado» (con reserva)"], VC),
  a("2026-12-17", "17:30", ["Taller de escritura «Remitente: Polo Norte» (con reserva)", "Obradoiro de escrita «Remitente: Polo Norte» (con reserva)"], VC),
  a("2026-12-18", "19:30", ["Cata «Harmonías a cegas»: blancos y espumosos gallegos, mayores de 18 (hasta las 20:45)", "Cata «Harmonías a cegas»: brancos e espumosos galegos, maiores de 18 (ata as 20:45)"], FAB, INS),
  a("2026-12-18", "20:00", ["SOAN: «Solsticio de inverno»", "SOAN: «Solsticio de inverno»"], GUS, ENT),
  a("2026-12-19", "11:00", ["Paseo guiado «Arte nas rúas» (unas 2 horas; sale del Mercado de Nadal; sin reserva)", "Paseo guiado «Arte nas rúas» (unhas 2 horas; sae do Mercado de Nadal; sen reserva)"], PM, GRA),
  a("2026-12-19", "11:00 y 12:30", ["Taller infantil «Caras máxicas, Nadal de cores» (de 4 a 12 años)", "Obradoiro infantil «Caras máxicas, Nadal de cores» (de 4 a 12 anos)"], MM, GRA),
  a("2026-12-19", "13:00", ["Claustromúsica: vermú con música", "Claustromúsica: vermú con música"], MM),
  a("2026-12-19", "17:00", ["Diverfest: musical infantil Disney", "Diverfest: musical infantil Disney"], GUS, ENT),
  a("2026-12-19", "17:30", ["Taller «A mesa perfecta»: decorar la mesa de fiesta (hasta las 19:00)", "Obradoiro «A mesa perfecta»: decorar a mesa de festa (ata as 19:00)"], FAB, INS),
  a("2026-12-19", "19:30", ["Curso «O menú esquecido»: sesión especial de Navidad, con Noelia Canto (hasta las 21:30)", "Curso «O menú esquecido»: sesión especial de Nadal, con Noelia Canto (ata as 21:30)"], FAB, INS),
  a("2026-12-19", "20:00", ["Sociedad Filarmónica Lucense: Cuarteto Gerhard", "Sociedade Filharmónica Lucense: Cuarteto Gerhard"], L("Círculo das Artes (Praza Maior, 23)")),
  a("2026-12-19", "20:30", ["Concierto de Ismael Serrano", "Concerto de Ismael Serrano"], FUX, ENT),
  a("2026-12-19", ["Toda la tarde", "Toda a tarde"], ["Carpa «Conto de Nadal»: cine, magia, música y cuentos para todos (hasta el 5 de enero)", "Carpa «Conto de Nadal»: cine, maxia, música e contos para todos (ata o 5 de xaneiro)"], L("Horta do Seminario"), GRA),
  a("2026-12-19", ["Todo el día", "Todo o día"], ["Carruseles infantiles gratis (hasta el 6 de enero)", "Carruseis infantís de balde (ata o 6 de xaneiro)"], L("Praza da Milagrosa y Praza de Ferrol", "Praza da Milagrosa e Praza de Ferrol"), GRA),
  a("2026-12-20", "11:00", ["Curso «Coroa viva»: centros de mesa colgantes con musgo y cintas (hasta las 13:00)", "Curso «Coroa viva»: centros de mesa colgantes con musgo e cintas (ata as 13:00)"], ORX, INS),
  a("2026-12-20", "18:00", ["Cata «Harmonías a cegas»: gran cata de despedida antes de Nochebuena, mayores de 18 (hasta las 19:15)", "Cata «Harmonías a cegas»: gran cata de peche antes da Noiteboa, maiores de 18 (ata as 19:15)"], FAB, INS),
  a("2026-12-20", "19:00", ["Tributo a Michael Jackson", "Tributo a Michael Jackson"], FUX, ENT),
  a("2026-12-20", HPC, ["Concierto de Terra Nova", "Concerto de Terra Nova"], FUX),
  {...a("2026-12-21", "9:15", ["Campamento «Nadal no MIHL» para niños (21, 22 y 23 de diciembre; y 29, 30 de diciembre y 4 de enero), hasta las 13:45", "Campamento «Nadal no MIHL» para nenos (21, 22 e 23 de decembro; e 29, 30 de decembro e 4 de xaneiro), ata as 13:45"], L("Museo Interactivo da Historia de Lugo (MIHL)"), ["Con reserva", "Con reserva"]), tel: "982 297 446", tel2: undefined},
  a("2026-12-21", "18:00", ["Presentación del libro «Patrimonio lúdico galego»", "Presentación do libro «Patrimonio lúdico galego»"], VC),
  a("2026-12-21", HPC, ["Gala UNICEF del Conservatorio de Danza", "Gala UNICEF do Conservatorio de Danza"], FUX),
  a("2026-12-22", "13:00", ["Banda Municipal de Música: quinteto de metales", "Banda Municipal de Música: quinteto de metais"], MM, GRA),
  a("2026-12-22", "16:30", ["Taller «A casa vestida de Nadal» (mayores de 60 años; con reserva)", "Obradoiro «A casa vestida de Nadal» (maiores de 60 anos; con reserva)"], VC),
  a("2026-12-22", "17:30", ["Taller «O ano en recortes» (con reserva)", "Obradoiro «O ano en recortes» (con reserva)"], VC),
  a("2026-12-22", "20:30", ["«Na Cerna do Son»", "«Na Cerna do Son»"], FUX, ENT),
  a("2026-12-23", "17:00", ["Paseo guiado «Patrimonio milenario» (unas 2 horas; sin reserva)", "Paseo guiado «Patrimonio milenario» (unhas 2 horas; sen reserva)"], PM, GRA),
  a("2026-12-23", "17:00", ["«Vaia Nadal»: juegos en los museos (hasta las 19:30; también el 26)", "«Vaia Nadal»: xogos nos museos (ata as 19:30; tamén o 26)"], L("Porta Miñá, Casa dos Mosaicos, Centro Arqueolóxico de San Roque y Centro de Interpretación da Muralla", "Porta Miñá, Casa dos Mosaicos, Centro Arqueolóxico de San Roque e Centro de Interpretación da Muralla"), GRA),
  a("2026-12-23", "17:30", ["Taller infantil «A tropa do Nadal» (con reserva)", "Obradoiro infantil «A tropa do Nadal» (con reserva)"], VC),
  a("2026-12-23", HPC, ["Concierto de Eloi Caldeiro", "Concerto de Eloi Caldeiro"], FUX),
  a("2026-12-24", "17:00", ["Taller infantil «Cartas desde o Polo Norte» (con reserva)", "Obradoiro infantil «Cartas desde o Polo Norte» (con reserva)"], VC),
  a("2026-12-26", "11:00", ["Paseo guiado «Patrimonio natural» (unas 2 horas; sin reserva)", "Paseo guiado «Patrimonio natural» (unhas 2 horas; sen reserva)"], PM, GRA),
  a("2026-12-26", "11:00 y 12:30", ["Taller infantil «Galletas de Nadal con formas» (de 4 a 12 años)", "Obradoiro infantil «Galletas de Nadal con formas» (de 4 a 12 anos)"], MM, GRA),
  a("2026-12-26", "11:00 y 12:30", ["Cuentacuentos infantil «O castiñeiro do Apalpador»", "Contacontos infantil «O castiñeiro do Apalpador»"], VC),
  a("2026-12-26", "17:00", ["«Vaia Nadal»: juegos en los museos (hasta las 19:30)", "«Vaia Nadal»: xogos nos museos (ata as 19:30)"], L("Porta Miñá, Casa dos Mosaicos, Centro Arqueolóxico de San Roque y Centro de Interpretación da Muralla", "Porta Miñá, Casa dos Mosaicos, Centro Arqueolóxico de San Roque e Centro de Interpretación da Muralla"), GRA),
  a("2026-12-26", "18:30", ["«El Show de Mickey»", "«El Show de Mickey»"], FUX, ENT),
  a("2026-12-26", "18:30", ["Claustromúsica: concierto", "Claustromúsica: concerto"], L("Praza de Abastos")),
  a("2026-12-26", "20:30", ["Xabier Díaz y las Adufeiras de Salitre", "Xabier Díaz e as Adufeiras de Salitre"], FUX, ENT),
  a("2026-12-26", HPC, ["Escape room de Navidad (también 27 de diciembre y 2, 3 y 6 de enero)", "Escape room de Nadal (tamén 27 de decembro e 2, 3 e 6 de xaneiro)"], L("Casa da Xuventude")),
  a("2026-12-27", "11:00", ["«Cousiñas xeitosas Nadal!» (para niños)", "«Cousiñas xeitosas Nadal!» (para nenos)"], VC),
  a("2026-12-27", "18:00", ["Musical «Tadeo Jones y la lámpara maravillosa»", "Musical «Tadeo Jones y la lámpara maravillosa»"], GUS, ENT),
  a("2026-12-28", "12:00", ["Taller «A mesa perfecta»: cocina de aprovechamiento con las sobras de Navidad (hasta las 13:30)", "Obradoiro «A mesa perfecta»: cociña de aproveitamento coas sobras de Nadal (ata as 13:30)"], FAB, INS),
  a("2026-12-28", "17:00", ["Teatro infantil «Carapuchiña vermella»", "Teatro infantil «Carapuchiña vermella»"], GUS, ENT),
  a("2026-12-28", "20:00", ["«El cascanueces»", "«O quebranoces»"], FUX, ENT),
  a("2026-12-30", "17:00", ["«O enigma de Lucus Augusti»: retos en el museo (hasta las 19:30; también el 3 de enero)", "«O enigma de Lucus Augusti»: retos no museo (ata as 19:30; tamén o 3 de xaneiro)"], L("Porta Miñá"), GRA),
  a("2026-12-30", "17:00", ["Paseo guiado «Patrimonio contemporáneo» (unas 2 horas; sin reserva)", "Paseo guiado «Patrimonio contemporáneo» (unhas 2 horas; sen reserva)"], PM, GRA),
  a("2026-12-31", "16:30", ["Carrera de San Silvestre", "Carreira de San Silvestre"], L("Centro de la ciudad", "Centro da cidade")),

  // ——— Enero ———
  a("2027-01-01", "19:00", ["Alabama Gospel Choir", "Alabama Gospel Choir"], FUX, ENT),
  a("2027-01-02", "11:00 y 12:30", ["Taller infantil «Refugallos de papel» (de 4 a 12 años)", "Obradoiro infantil «Refugallos de papel» (de 4 a 12 anos)"], MM, GRA),
  a("2027-01-02", "11:00 y 12:30", ["Cuentacuentos «Os Bolechas van á cabalgata dos Reis Magos»", "Contacontos «Os Bolechas van á cabalgata dos Reis Magos»"], VC),
  a("2027-01-03", "11:00 y 12:30", ["«Cousiñas xeitosas Nadal!» (para niños)", "«Cousiñas xeitosas Nadal!» (para nenos)"], VC),
  a("2027-01-03", "17:00", ["«O enigma de Lucus Augusti»: retos en el museo (hasta las 19:30)", "«O enigma de Lucus Augusti»: retos no museo (ata as 19:30)"], L("Porta Miñá"), GRA),
  a("2027-01-03", HPC, ["Exhibición de cubo de Rubik", "Exhibición de cubo de Rubik"], VC),
  a("2027-01-05", "18:00", ["Cabalgata de Reyes: sale de la rúa Monte Faro y llega a la Praza Maior hacia las 19:30. Pasa por Avenida da Coruña, San Fernando, Praza de Ferrol, San Marcos y rúa da Raíña", "Cabalgata de Reis: sae da rúa Monte Faro e chega á Praza Maior cara ás 19:30. Pasa pola Avenida da Coruña, San Fernando, Praza de Ferrol, San Marcos e rúa da Raíña"], L("Rúa Monte Faro → Praza Maior")),
  a("2027-01-06", HPC, ["Concierto de Año Nuevo: Johann Strauss", "Concerto de Aninovo: Johann Strauss"], FUX),
  a("2027-01-07", "20:00", ["Galicia Magic Fest", "Galicia Magic Fest"], FUX, ENT)
  ]
};
// Las horas «11:00 y 12:30» en gallego
window.AGENDA_NADAL.actos.forEach(e => { if(!e.hgl && / y /.test(e.h)) e.hgl = e.h.replace(" y ", " e "); });
})();
