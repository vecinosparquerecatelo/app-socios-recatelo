/* Agenda Cultural Lugo (pestaña «Agenda Cultural Lugo»). Regla de Marta (14-nov): sin enlaces a empresas;
   de cada acto solo nombre, sitio, hora y un teléfono público para reservar. La app enseña los actos de hoy en adelante.
   d: día (AAAA-MM-DD) · h: hora · t: nombre del acto · l: sitio · tel: teléfono para reservar · tel2: otro teléfono (opcional)
   NAVIDAD: lo del programa «Un Nadal para todos» del Concello va en nadal.js (3-dic). No repetirlo aquí ni tocar nadal.js en las puestas al día. */
window.AGENDA_ACT = "2026-12-03";
const TEL_CONCELLO = {tel:"010", tel2:"982 297 350"}; // Concello de Lugo: 010; desde fuera de Lugo 982 297 350
const TEL_DEPUTACION = {tel:"982 260 000"};
const TEL_CIRCULO = {tel:"982 225 456"}; // Círculo das Artes, oficina (11:00-13:00 y 16:30-20:30)
window.AGENDA = [
  // Marta, 24-nov: lo organiza una socia; mantener hasta que pase (no quitar en las puestas al día)
  {d:"2026-12-03", h:"20:30", t:"Teatro: «Black Box, unha saga épica»", tgl:"Teatro: «Black Box, unha saga épica»", l:"Auditorio Gustavo Freire", ...TEL_CONCELLO},
  {d:"2026-12-10", h:"18:00", t:"«Nadal cheo de contos» (cuentos de Navidad)", tgl:"«Nadal cheo de contos» (contos de Nadal)", l:"Biblioteca Municipal", ...TEL_CONCELLO},
  {d:"2026-12-29", h:"19:00", t:"Speak and Coffee: conversación en inglés", tgl:"Speak and Coffee: conversa en inglés", l:"Círculo das Artes (Praza Maior, 23)", ...TEL_CIRCULO},
  {d:"2026-12-03", h:"17:00", t:"Taller «Laboratorio de historias»", tgl:"Obradoiro «Laboratorio de historias»", l:"O Vello Cárcere", ...TEL_CONCELLO},
  {d:"2026-12-03", h:"18:00", t:"Taller de escritura creativa", tgl:"Obradoiro de escrita creativa", l:"O Vello Cárcere", ...TEL_CONCELLO},
  {d:"2026-12-12", h:"19:00", t:"Concierto de Miguel Costas «45 anos cantando por ti» (gratis, entrada libre hasta completar aforo; mayores de 14 años)", tgl:"Concerto de Miguel Costas «45 anos cantando por ti» (de balde, entrada libre ata completar o aforo; maiores de 14 anos)", l:"Auditorio Fuxan os Ventos", ...TEL_CONCELLO},
  {d:"2026-12-21", h:"Fin de plazo", t:"Concurso de postales de Navidad para niños de 4 a 12 años (solo socios del Círculo): último día para entregarlas en la oficina", tgl:"Concurso de postais de Nadal para nenos de 4 a 12 anos (só socios do Círculo): último día para entregalas na oficina", l:"Círculo das Artes (Praza Maior, 23)", ...TEL_CIRCULO},
  {d:"2026-12-04", h:"20:00", t:"Concierto de la Real Filharmonía de Galicia con Sergey Malov", tgl:"Concerto da Real Filharmonía de Galicia con Sergey Malov", l:"Círculo das Artes (Praza Maior, 23)", ...TEL_CIRCULO},
  {d:"2026-12-05", h:"11:00 y 12:30", t:"Cuentacuentos para los más pequeños: «Elisa no mundo das marabillas»", tgl:"Contacontos para os máis pequenos: «Elisa no mundo das marabillas»", l:"O Vello Cárcere", ...TEL_CONCELLO},
  {d:"2026-12-05", h:"11:00", t:"Talleres en el mercado para familias (sábados hasta el 26 de diciembre)", tgl:"Obradoiros no mercado para familias (sábados ata o 26 de decembro)", l:"Mercado Municipal de Lugo", ...TEL_CONCELLO},
  {d:"2026-12-05", h:"12:00", t:"Club de lectura «Ler a memoria»", tgl:"Club de lectura «Ler a memoria»", l:"O Vello Cárcere", ...TEL_CONCELLO},
  {d:"2026-12-05", h:"16:30", t:"Xuven Lugo: actividades para niños y jóvenes (hasta el 7 de enero)", tgl:"Xuven Lugo: actividades para nenos e mozos (ata o 7 de xaneiro)", l:"Pazo de Feiras e Congresos de Lugo (Diputación)", lgl:"Pazo de Feiras e Congresos de Lugo (Deputación)", ...TEL_DEPUTACION},
  {d:"2026-12-05", h:"17:00", t:"Música, comedia y magia con «Charlatán Rodríguez»", tgl:"Música, comedia e maxia con «Charlatán Rodríguez»", l:"Casa-Museo Manuel María", ...TEL_CONCELLO},
  {d:"2026-12-06", h:"11:00", t:"Cousiñas xeitosas: Día de los Derechos Humanos (para niños)", tgl:"Cousiñas xeitosas: Día dos Dereitos Humanos (para nenos)", l:"O Vello Cárcere", ...TEL_CONCELLO},
  {d:"2026-12-07", h:"17:00", t:"Taller «As voces do cárcere»", tgl:"Obradoiro «As voces do cárcere»", l:"O Vello Cárcere", ...TEL_CONCELLO},
  {d:"2026-12-08", h:"17:30", t:"Taller juvenil «Á marxe»", tgl:"Obradoiro xuvenil «Á marxe»", l:"O Vello Cárcere", ...TEL_CONCELLO},
  {d:"2026-12-15", h:"20:30", t:"Concierto: New Orleans Gospel Choir (15 €)", tgl:"Concerto: New Orleans Gospel Choir (15 €)", l:"Auditorio Fuxan os Ventos", ...TEL_CONCELLO},
  {d:"2026-12-16", h:"20:30", t:"Concierto de Martha Argerich y Pablo Galdo (20 €)", tgl:"Concerto de Martha Argerich e Pablo Galdo (20 €)", l:"Auditorio Fuxan os Ventos", ...TEL_CONCELLO}
];
