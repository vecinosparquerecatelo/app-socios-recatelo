/* Agenda Cultural Lugo (pestaña «Agenda Cultural Lugo»). Regla de Marta (14-nov): sin enlaces a empresas;
   de cada acto solo nombre, sitio, hora y un teléfono público para reservar. La app enseña los actos de hoy en adelante.
   d: día (AAAA-MM-DD) · h: hora · t: nombre del acto · l: sitio · tel: teléfono para reservar · tel2: otro teléfono (opcional)
   NAVIDAD: lo del programa «Un Nadal para todos» del Concello va en nadal.js (3-dic). No repetirlo aquí ni tocar nadal.js en las puestas al día. */
window.AGENDA_ACT = "2026-12-21";
const TEL_CONCELLO = {tel:"010", tel2:"982 297 350"}; // Concello de Lugo: 010; desde fuera de Lugo 982 297 350
const TEL_DEPUTACION = {tel:"982 260 000"};
const TEL_CIRCULO = {tel:"982 225 456"}; // Círculo das Artes, oficina (11:00-13:00 y 16:30-20:30)
window.AGENDA = [
  {d:"2026-12-29", h:"19:00", t:"Speak and Coffee: conversación en inglés", tgl:"Speak and Coffee: conversa en inglés", l:"Círculo das Artes (Praza Maior, 23)", ...TEL_CIRCULO},
  {d:"2026-12-21", h:"20:00", t:"Estreno del documental «O soño racionalista», sobre los arquitectos Eloy Maquieira y Alfredo Vila, dirigido por Xosé Reigosa y Jaime Pardo", tgl:"Estrea do documental «O soño racionalista», sobre os arquitectos Eloy Maquieira e Alfredo Vila, dirixido por Xosé Reigosa e Jaime Pardo", l:"Auditorio de la Deputación de Lugo", lgl:"Auditorio da Deputación de Lugo", ...TEL_DEPUTACION},
  {d:"2026-12-21", h:"Fin de plazo", t:"Concurso de postales de Navidad para niños de 4 a 12 años (solo socios del Círculo): último día para entregarlas en la oficina", tgl:"Concurso de postais de Nadal para nenos de 4 a 12 anos (só socios do Círculo): último día para entregalas na oficina", l:"Círculo das Artes (Praza Maior, 23)", ...TEL_CIRCULO},
  {d:"2026-12-21", h:"17:00", t:"Taller «As voces do cárcere»", tgl:"Obradoiro «As voces do cárcere»", l:"O Vello Cárcere", ...TEL_CONCELLO},
  {d:"2026-12-21", h:"19:30", t:"Concierto de música de cámara latinoamericana y argentina", tgl:"Concerto de música de cámara latinoamericana e arxentina", l:"O Vello Cárcere", ...TEL_CONCELLO},
  {d:"2026-12-21", h:"20:00", t:"Mujer y televisión: conversación con María Lamela", tgl:"Muller e televisión: conversa con María Lamela", l:"Casa do Saber (Deputación)", ...TEL_DEPUTACION},
  {d:"2026-12-22", h:"16:30", t:"Taller «Crea+»", tgl:"Obradoiro «Crea+»", l:"O Vello Cárcere", ...TEL_CONCELLO},
  {d:"2026-12-22", h:"17:30", t:"Taller juvenil «Á marxe: O ano en recortes»", tgl:"Obradoiro xuvenil «Á marxe: O ano en recortes»", l:"O Vello Cárcere", ...TEL_CONCELLO},
  {d:"2026-12-22", h:"18:30", t:"Club de lectura con Ana Cabaleiro: «Xa vemos Palmeiras»", tgl:"Club de lectura con Ana Cabaleiro: «Xa vemos Palmeiras»", l:"O Vello Cárcere", ...TEL_CONCELLO},
  {d:"2026-12-22", h:"20:30", t:"Concierto «Na cerna do son»", tgl:"Concerto «Na cerna do son»", l:"Auditorio Fuxan os Ventos", ...TEL_CONCELLO},
  {d:"2026-12-23", h:"17:30", t:"Taller para familias «A toda cor: A tropa do Nadal»", tgl:"Obradoiro para familias «A toda cor: A tropa do Nadal»", l:"O Vello Cárcere", ...TEL_CONCELLO},
  {d:"2026-12-26", h:"11:00 y 12:30", t:"Cuentacuentos para los más pequeños: «O castiñeiro do Apalpador»", tgl:"Contacontos para os máis pequenos: «O castiñeiro do Apalpador»", l:"O Vello Cárcere", ...TEL_CONCELLO},
  {d:"2026-12-27", h:"11:00", t:"«Cousiñas xeitosas: ¡Navidad!» (actividad infantil)", tgl:"«Cousiñas xeitosas: Nadal!» (actividade infantil)", l:"O Vello Cárcere", ...TEL_CONCELLO}
];
