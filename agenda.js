/* Agenda Cultural Lugo (pestaña «Agenda Cultural Lugo»). Regla de Marta (14-nov): sin enlaces a empresas;
   de cada acto solo nombre, sitio, hora y un teléfono público para reservar. La app enseña los actos de hoy en adelante.
   d: día (AAAA-MM-DD) · h: hora · t: nombre del acto · l: sitio · tel: teléfono para reservar · tel2: otro teléfono (opcional)
   NAVIDAD: lo del programa «Un Nadal para todos» del Concello va en nadal.js (3-dic). No repetirlo aquí ni tocar nadal.js en las puestas al día. */
window.AGENDA_ACT = "2026-12-19";
const TEL_CONCELLO = {tel:"010", tel2:"982 297 350"}; // Concello de Lugo: 010; desde fuera de Lugo 982 297 350
const TEL_DEPUTACION = {tel:"982 260 000"};
const TEL_CIRCULO = {tel:"982 225 456"}; // Círculo das Artes, oficina (11:00-13:00 y 16:30-20:30)
window.AGENDA = [
  {d:"2026-12-29", h:"19:00", t:"Speak and Coffee: conversación en inglés", tgl:"Speak and Coffee: conversa en inglés", l:"Círculo das Artes (Praza Maior, 23)", ...TEL_CIRCULO},
  {d:"2026-12-21", h:"20:00", t:"Estreno del documental «O soño racionalista», sobre los arquitectos Eloy Maquieira y Alfredo Vila, dirigido por Xosé Reigosa y Jaime Pardo", tgl:"Estrea do documental «O soño racionalista», sobre os arquitectos Eloy Maquieira e Alfredo Vila, dirixido por Xosé Reigosa e Jaime Pardo", l:"Auditorio de la Deputación de Lugo", lgl:"Auditorio da Deputación de Lugo", ...TEL_DEPUTACION},
  {d:"2026-12-21", h:"Fin de plazo", t:"Concurso de postales de Navidad para niños de 4 a 12 años (solo socios del Círculo): último día para entregarlas en la oficina", tgl:"Concurso de postais de Nadal para nenos de 4 a 12 anos (só socios do Círculo): último día para entregalas na oficina", l:"Círculo das Artes (Praza Maior, 23)", ...TEL_CIRCULO},
  {d:"2026-12-17", h:"17:00", t:"Taller «Laboratorio de historias: Cartas desde el Polo Norte»", tgl:"Obradoiro «Laboratorio de historias: Cartas desde o Polo Norte»", l:"O Vello Cárcere", ...TEL_CONCELLO},
  {d:"2026-12-17", h:"18:00", t:"Taller de escritura creativa «Remitente: Polo Norte»", tgl:"Obradoiro de escrita creativa «Remitente: Polo Norte»", l:"O Vello Cárcere", ...TEL_CONCELLO},
  {d:"2026-12-17", h:"19:00", t:"«Lugo con Memoria»: María Vázquez, la maestra socialista eliminada por el franquismo", tgl:"«Lugo con Memoria»: María Vázquez, a mestra socialista eliminada polo franquismo", l:"Deputación de Lugo", ...TEL_DEPUTACION},
  {d:"2026-12-19", h:"11:00 y 12:30", t:"Cuentacuentos para los más pequeños: «A horta de Simón»", tgl:"Contacontos para os máis pequenos: «A horta de Simón»", l:"O Vello Cárcere", ...TEL_CONCELLO},
  {d:"2026-12-19", h:"12:00", t:"Club de lectura «En-clave feminista»", tgl:"Club de lectura «En-clave feminista»", l:"O Vello Cárcere", ...TEL_CONCELLO}
];
