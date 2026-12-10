/* Agenda Cultural Lugo (pestaña «Agenda Cultural Lugo»). Regla de Marta (14-nov): sin enlaces a empresas;
   de cada acto solo nombre, sitio, hora y un teléfono público para reservar. La app enseña los actos de hoy en adelante.
   d: día (AAAA-MM-DD) · h: hora · t: nombre del acto · l: sitio · tel: teléfono para reservar · tel2: otro teléfono (opcional)
   NAVIDAD: lo del programa «Un Nadal para todos» del Concello va en nadal.js (3-dic). No repetirlo aquí ni tocar nadal.js en las puestas al día. */
window.AGENDA_ACT = "2026-12-10";
const TEL_CONCELLO = {tel:"010", tel2:"982 297 350"}; // Concello de Lugo: 010; desde fuera de Lugo 982 297 350
const TEL_DEPUTACION = {tel:"982 260 000"};
const TEL_CIRCULO = {tel:"982 225 456"}; // Círculo das Artes, oficina (11:00-13:00 y 16:30-20:30)
window.AGENDA = [
  // Marta, 24-nov: lo organiza una socia; mantener hasta que pase (no quitar en las puestas al día)
  {d:"2026-12-10", h:"18:00", t:"«Nadal cheo de contos» (cuentos de Navidad)", tgl:"«Nadal cheo de contos» (contos de Nadal)", l:"Museo MIHL", ...TEL_CONCELLO},
  {d:"2026-12-29", h:"19:00", t:"Speak and Coffee: conversación en inglés", tgl:"Speak and Coffee: conversa en inglés", l:"Círculo das Artes (Praza Maior, 23)", ...TEL_CIRCULO},
  {d:"2026-12-12", h:"19:00", t:"Concierto de Miguel Costas «45 anos cantando por ti» (gratis, entrada libre hasta completar aforo; mayores de 14 años)", tgl:"Concerto de Miguel Costas «45 anos cantando por ti» (de balde, entrada libre ata completar o aforo; maiores de 14 anos)", l:"Auditorio Fuxan os Ventos", ...TEL_CONCELLO},
  {d:"2026-12-21", h:"Fin de plazo", t:"Concurso de postales de Navidad para niños de 4 a 12 años (solo socios del Círculo): último día para entregarlas en la oficina", tgl:"Concurso de postais de Nadal para nenos de 4 a 12 anos (só socios do Círculo): último día para entregalas na oficina", l:"Círculo das Artes (Praza Maior, 23)", ...TEL_CIRCULO},
  {d:"2026-12-15", h:"20:30", t:"Concierto: New Orleans Gospel Choir (15 €)", tgl:"Concerto: New Orleans Gospel Choir (15 €)", l:"Auditorio Fuxan os Ventos", ...TEL_CONCELLO},
  {d:"2026-12-16", h:"20:30", t:"Concierto de Martha Argerich y Pablo Galdo (20 €)", tgl:"Concerto de Martha Argerich e Pablo Galdo (20 €)", l:"Auditorio Fuxan os Ventos", ...TEL_CONCELLO},
  {d:"2026-12-10", h:"17:00", t:"Taller «Laboratorio de historias»", tgl:"Obradoiro «Laboratorio de historias»", l:"O Vello Cárcere", ...TEL_CONCELLO},
  {d:"2026-12-10", h:"18:00", t:"Taller de escritura creativa", tgl:"Obradoiro de escrita creativa", l:"O Vello Cárcere", ...TEL_CONCELLO},
  {d:"2026-12-11", h:"16:30", t:"Jornada sobre la obra de Darío Xohán Cabana", tgl:"Xornada sobre a obra de Darío Xohán Cabana", l:"O Vello Cárcere", ...TEL_CONCELLO},
  {d:"2026-12-12", h:"11:00 y 12:30", t:"Cuentacuentos para los más pequeños: «Chuvisca»", tgl:"Contacontos para os máis pequenos: «Chuvisca»", l:"O Vello Cárcere", ...TEL_CONCELLO},
  {d:"2026-12-12", h:"12:00", t:"Club de lectura infantil «Ratiños de biblioteca»", tgl:"Club de lectura infantil «Ratiños de biblioteca»", l:"O Vello Cárcere", ...TEL_CONCELLO},
  {d:"2026-12-12", h:"11:30", t:"Taller de coronas de Navidad", tgl:"Obradoiro de coroas de Nadal", l:"Círculo das Artes (Praza Maior, 23)", ...TEL_CIRCULO},
  {d:"2026-12-12", h:"19:00", t:"Concierto Candlelight: tributo a ABBA", tgl:"Concerto Candlelight: tributo a ABBA", l:"Círculo das Artes (Praza Maior, 23)", ...TEL_CIRCULO},
  {d:"2026-12-13", h:"11:00", t:"«Cousiñas xeitosas: ¡Invierno!» (actividad infantil)", tgl:"«Cousiñas xeitosas: Inverno!» (actividade infantil)", l:"O Vello Cárcere", ...TEL_CONCELLO},
  {d:"2026-12-14", h:"17:00", t:"Taller «Un cárcere aberto»", tgl:"Obradoiro «Un cárcere aberto»", l:"O Vello Cárcere", ...TEL_CONCELLO},
  {d:"2026-12-14", h:"19:30", t:"Presentación de «Mentres quede corazón», de SÉS", tgl:"Presentación de «Mentres quede corazón», de SÉS", l:"Casa do Saber (Deputación)", ...TEL_DEPUTACION},
  {d:"2026-12-15", h:"16:30", t:"Taller «Crea+»", tgl:"Obradoiro «Crea+»", l:"O Vello Cárcere", ...TEL_CONCELLO}
];
