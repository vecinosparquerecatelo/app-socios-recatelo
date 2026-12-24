/* Agenda Cultural Lugo (pestaña «Agenda Cultural Lugo»). Regla de Marta (14-nov): sin enlaces a empresas;
   de cada acto solo nombre, sitio, hora y un teléfono público para reservar. La app enseña los actos de hoy en adelante.
   d: día (AAAA-MM-DD) · h: hora · t: nombre del acto · l: sitio · tel: teléfono para reservar · tel2: otro teléfono (opcional)
   NAVIDAD: lo del programa «Un Nadal para todos» del Concello va en nadal.js (3-dic). No repetirlo aquí ni tocar nadal.js en las puestas al día. */
window.AGENDA_ACT = "2026-12-24";
const TEL_CONCELLO = {tel:"010", tel2:"982 297 350"}; // Concello de Lugo: 010; desde fuera de Lugo 982 297 350
const TEL_DEPUTACION = {tel:"982 260 000"};
const TEL_CIRCULO = {tel:"982 225 456"}; // Círculo das Artes, oficina (11:00-13:00 y 16:30-20:30)
window.AGENDA = [
  {d:"2026-12-29", h:"19:00", t:"Speak and Coffee: conversación en inglés", tgl:"Speak and Coffee: conversa en inglés", l:"Círculo das Artes (Praza Maior, 23)", ...TEL_CIRCULO},
  {d:"2026-12-26", h:"11:00 y 12:30", t:"Cuentacuentos para los más pequeños: «O castiñeiro do Apalpador»", tgl:"Contacontos para os máis pequenos: «O castiñeiro do Apalpador»", l:"O Vello Cárcere", ...TEL_CONCELLO},
  {d:"2026-12-27", h:"11:00", t:"«Cousiñas xeitosas: ¡Navidad!» (actividad infantil)", tgl:"«Cousiñas xeitosas: Nadal!» (actividade infantil)", l:"O Vello Cárcere", ...TEL_CONCELLO},
  {d:"2026-12-28", h:"17:00", t:"Taller «Un cárcere aberto»", tgl:"Obradoiro «Un cárcere aberto»", l:"O Vello Cárcere", ...TEL_CONCELLO},
  {d:"2026-12-29", h:"16:30", t:"Taller «Crea+»", tgl:"Obradoiro «Crea+»", l:"O Vello Cárcere", ...TEL_CONCELLO},
  {d:"2026-12-29", h:"17:30", t:"Taller juvenil «Á marxe»", tgl:"Obradoiro xuvenil «Á marxe»", l:"O Vello Cárcere", ...TEL_CONCELLO},
  {d:"2026-12-30", h:"17:30", t:"Taller para familias «A toda cor»", tgl:"Obradoiro para familias «A toda cor»", l:"O Vello Cárcere", ...TEL_CONCELLO},
  {d:"2027-01-02", h:"11:00 y 12:30", t:"Cuentacuentos para los más pequeños: «Os Bolechas van á cabalgata dos Reis Magos»", tgl:"Contacontos para os máis pequenos: «Os Bolechas van á cabalgata dos Reis Magos»", l:"O Vello Cárcere", ...TEL_CONCELLO},
  {d:"2027-01-03", h:"11:00", t:"«Cousiñas xeitosas: ¡Navidad!» (actividad infantil)", tgl:"«Cousiñas xeitosas: Nadal!» (actividade infantil)", l:"O Vello Cárcere", ...TEL_CONCELLO}
];
