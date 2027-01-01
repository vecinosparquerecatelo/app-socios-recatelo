/* Conexión de la app con Supabase (base de datos, archivos y acceso).
   Imita la pequeña interfaz window.claude.use(...) que usa la app, para que
   el código de la app sea el mismo dentro y fuera de Claude. */
(function(){
  const CFG = window.APP_CONFIG || {};
  const configured = /^https:\/\//.test(CFG.SUPABASE_URL || "") && !!CFG.SUPABASE_ANON_KEY && !CFG.SUPABASE_ANON_KEY.includes("PEGAR");
  const sb = configured ? window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, storageKey: "recatelo-sesion" }
  }) : null;
  const DEFAULT_LOGO = "c37727719b16fb206a49359b064fca6d";
  const state = { uid: null, directiva: false, email: null };
  let readyResolve; const ready = new Promise(r => readyResolve = r);

  /* ---------- archivos ---------- */
  /* Los archivos (fotos y PDF) están en un almacén privado: solo se ven con enlaces
     firmados que Supabase da a socios y directiva, y que caducan a las 6 horas.
     Mientras llega el enlace se pone una imagen vacía y luego se cambia sola. */
  const VACIA = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
  const firmadas = new Map(); // id -> { url, hasta }
  const porFirmar = new Set(); let firmando = null;
  const SEG = 6 * 3600;
  function cacheada(id){ const c = firmadas.get(id); return c && c.hasta > Date.now() ? c.url : null; }
  function ponerCambio(){
    document.querySelectorAll('img[src^="' + VACIA + '#"], a[href^="' + VACIA + '#"]').forEach(el => {
      const at = el.tagName === "A" ? "href" : "src", v = el.getAttribute(at);
      const id = decodeURIComponent(v.slice(v.indexOf("#") + 1)), u = cacheada(id);
      if(u) el.setAttribute(at, u);
    });
  }
  // PDF fijos de la app (docs/...): si aún no están en el almacén, se abren desde su copia cifrada
  async function pdfCifrado(id){
    const k = await claveApp(); if(!k) return null;
    const r = await fetch("docs-c/" + id.slice(5) + ".enc", { cache: "no-cache" }); if(!r.ok) return null;
    return URL.createObjectURL(new Blob([await descifrar(k, await r.arrayBuffer())], { type: /\.jpe?g$/i.test(id) ? "image/jpeg" : "application/pdf" }));
  }
  async function firmarPendientes(){
    await ready; await new Promise(r => setTimeout(r, 30));
    const ids = [...porFirmar]; porFirmar.clear();
    try{
      const res = await firmarVarios(ids);
      for(const id of ids){
        let url = res[id] || null, hasta = Date.now() + (SEG - 600) * 1000;
        if(!url && id.startsWith("docs/")){ try{ url = await pdfCifrado(id); }catch(e){} }
        if(!url){ url = sb.storage.from("archivos").getPublicUrl(id).data.publicUrl; hasta = Date.now() + 60000; } // por si el almacén aún es público
        firmadas.set(id, { url, hasta });
      }
    }catch(e){}
    firmando = null; ponerCambio();
    if(porFirmar.size) programar();
  }
  async function firmarVarios(ids){
    const out = {};
    for(let i = 0; i < ids.length; i += 100){
      const { data } = await sb.storage.from("archivos").createSignedUrls(ids.slice(i, i + 100), SEG);
      (data || []).forEach(x => { if(x && x.path && x.signedUrl && !x.error) out[x.path] = x.signedUrl; });
    }
    return out;
  }
  function programar(){ if(!firmando) firmando = firmarPendientes(); return firmando; }
  window.blobUrl = function(id){
    if(!id || id === DEFAULT_LOGO) return "logo.jpg";
    const u = cacheada(id); if(u) return u;
    porFirmar.add(id); programar();
    return VACIA + "#" + encodeURIComponent(id);
  };
  // Para cuando hace falta el enlace ya (descargar una foto para editarla)
  window.urlArchivo = async function(id){
    if(!id || id === DEFAULT_LOGO) return "logo.jpg";
    let u = cacheada(id); if(u) return u;
    for(let i = 0; i < 3 && !cacheada(id); i++){ porFirmar.add(id); await programar(); }
    return cacheada(id) || sb.storage.from("archivos").getPublicUrl(id).data.publicUrl;
  };

  /* ---------- contenido cifrado (avisos fijos, PDF de la app) ---------- */
  let claveP = null;
  function claveApp(){
    if(!claveP) claveP = (async () => {
      const { data, error } = await sb.from("docs").select("data").eq("coll", "clave").eq("id", "app").maybeSingle();
      if(error || !data || !data.data || !data.data.k) throw 0;
      const raw = Uint8Array.from(atob(data.data.k), c => c.charCodeAt(0));
      return crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["decrypt"]);
    })().catch(() => { claveP = null; return null; });
    return claveP;
  }
  async function descifrar(k, buf){
    const b = new Uint8Array(buf);
    return crypto.subtle.decrypt({ name: "AES-GCM", iv: b.slice(0, 12) }, k, b.slice(12));
  }
  /* Audio de lectura grabado (Marta, 1-ene-2027): audio-c/<idioma>/<hash>.mp3.enc, cifrado como lo demás */
  const audios = new Map();
  window.audioCifrado = function(p){
    if(!audios.has(p)) audios.set(p, (async () => {
      await ready; const k = await claveApp(); if(!k) throw 0;
      const r = await fetch(p + ".enc"); if(!r.ok) throw 0;
      return URL.createObjectURL(new Blob([await descifrar(k, await r.arrayBuffer())], { type: "audio/mpeg" }));
    })().catch(() => { audios.delete(p); return null; }));
    return audios.get(p);
  };
  /* Fotos de los avisos (carteles/) y vídeos (videos/): en el repositorio público solo están cifrados (.enc)
     y se abren con la clave que Supabase da a socios y directiva (Marta, 28-nov: sin código no se puede ver nada).
     Al pintar la app, src="carteles/x.jpg" se cambia por data-csrc y aquí se pone la copia descifrada. */
  const MEDIA_RE = /\b(src|poster|href)="((?:carteles|videos)\/[^"#?]+)"/g;
  const medias = new Map();
  function media(p){
    if(!medias.has(p)) medias.set(p, (async () => {
      await ready; const k = await claveApp(); if(!k) throw 0;
      const r = await fetch(p + ".enc"); if(!r.ok) throw 0;
      const tipo = /\.mp4$/i.test(p) ? "video/mp4" : /\.png$/i.test(p) ? "image/png" : "image/jpeg";
      return URL.createObjectURL(new Blob([await descifrar(k, await r.arrayBuffer())], { type: tipo }));
    })().catch(() => { medias.delete(p); return null; }));
    return medias.get(p);
  }
  const ATR = { csrc: "src", cposter: "poster", chref: "href" };
  function ponerMedia(el, d){ const p = el.getAttribute("data-" + d); el.removeAttribute("data-" + d); media(p).then(u => { if(u) el.setAttribute(ATR[d], u); }); }
  const verVideo = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => { if(e.isIntersecting){ verVideo.unobserve(e.target); if(e.target.hasAttribute("data-csrc")) ponerMedia(e.target, "csrc"); } }), { rootMargin: "300px" }) : null;
  function ponerMedios(root){
    root.querySelectorAll("[data-csrc],[data-cposter],[data-chref]").forEach(el => {
      for(const d in ATR){
        if(!el.hasAttribute("data-" + d)) continue;
        if(d === "csrc" && el.tagName === "VIDEO" && verVideo) verVideo.observe(el); // los vídeos solo se bajan cuando se ven en pantalla
        else ponerMedia(el, d);
      }
    });
  }
  // Si tocan ▶ antes de que el vídeo esté listo, se espera y se pone en marcha
  document.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest(".vplay"); if(!b) return;
    const v = b.parentNode.querySelector("video"); if(!v || v.getAttribute("src")) return;
    const p = v.getAttribute("data-csrc"); if(p){ v.removeAttribute("data-csrc"); if(verVideo) verVideo.unobserve(v); media(p).then(u => { if(u){ v.setAttribute("src", u); v.play().catch(() => {}); } }); }
    else { const t = setInterval(() => { if(v.getAttribute("src")){ clearInterval(t); v.play().catch(() => {}); } }, 200); setTimeout(() => clearInterval(t), 30000); }
  }, true);
  const innerDesc = Object.getOwnPropertyDescriptor(Element.prototype, "innerHTML");
  Object.defineProperty(Element.prototype, "innerHTML", { configurable: true, enumerable: innerDesc.enumerable, get(){ return innerDesc.get.call(this); }, set(v){
    const hay = typeof v === "string" && (v.includes("carteles/") || v.includes("videos/"));
    if(hay) v = v.replace(MEDIA_RE, (m, a, p) => 'data-c' + a + '="' + p + '"');
    innerDesc.set.call(this, v);
    if(hay) ponerMedios(this);
  }});

  let privadoP = null;
  window.contenidoPrivado = function(){
    if(!privadoP) privadoP = (async () => {
      await ready; if(!state.uid) throw 0;
      const k = await claveApp(); if(!k) throw 0;
      const r = await fetch("privado.bin", { cache: "no-cache" }); if(!r.ok) throw 0;
      const p = JSON.parse(new TextDecoder().decode(await descifrar(k, await r.arrayBuffer())));
      if(state.directiva) subirPdfFijos(p).catch(() => {});
      return p;
    })().catch(() => { privadoP = null; return null; });
    return privadoP;
  };
  // La directiva pasa una vez los PDF fijos al almacén privado (así se abren igual que los demás en iPhone)
  async function subirPdfFijos(p){
    const ids = [...new Set((p.semillas || []).flatMap(s => [s.doc, s.doc2, s.docGl]).filter(d => d && d.startsWith("docs/")))];
    if(!ids.length) return;
    const ya = await firmarVarios(ids), k = await claveApp(); if(!k) return;
    for(const id of ids){
      if(ya[id]) continue;
      const r = await fetch("docs-c/" + id.slice(5) + ".enc", { cache: "no-cache" }); if(!r.ok) continue;
      const pdf = new Blob([await descifrar(k, await r.arrayBuffer())], { type: "application/pdf" });
      const { error } = await sb.storage.from("archivos").upload(id, pdf, { contentType: "application/pdf", upsert: false });
      if(!error) firmadas.delete(id);
    }
  }

  // Recuentos que calcula Supabase sin enseñar quién ha votado o apoyado
  window.rpcApp = async (name, args) => { const { data, error } = await sb.rpc(name, args || {}); if(error) throw err("unavailable", error.message); return data; };

  /* ---------- base de datos con forma de documentos ---------- */
  const listeners = new Map(); // key -> Set(fn)
  const err = (code, message) => ({ code, message });
  function split(path){ const p = path.split("/"); return { coll: p[0], id: p[1] }; }
  function snapDoc(id, row){ const d = row ? row.data : undefined; return { id, exists: !!row, data: () => d, metadata: { fromCache:false, hasPendingWrites:false } }; }
  async function fetchColl(coll){
    const { data, error } = await sb.from("docs").select("id,data").eq("coll", coll).limit(1000);
    if(error) throw err("unavailable", error.message);
    const docs = data.map(r => snapDoc(r.id, r));
    return { docs, size: docs.length, empty: !docs.length, docChanges: () => [], metadata: { fromCache:false, hasPendingWrites:false } };
  }
  async function fetchDoc(coll, id){
    const { data, error } = await sb.from("docs").select("id,data").eq("coll", coll).eq("id", id).maybeSingle();
    if(error) throw err("unavailable", error.message);
    return snapDoc(id, data);
  }
  function notify(coll){
    for(const [key, set] of listeners){
      if(key === coll || key.startsWith(coll + "/")) set.forEach(fn => fn());
    }
  }
  function listen(key, run){
    if(!listeners.has(key)) listeners.set(key, new Set());
    listeners.get(key).add(run); run();
    return () => listeners.get(key) && listeners.get(key).delete(run);
  }
  function refreshAll(){ for(const set of listeners.values()) set.forEach(fn => fn()); }
  // Si a alguien le bloquean el código (o deja de ser socio) con la app abierta, se le cierra al momento (Marta, 18-nov)
  async function comprobarAcceso(){
    if(!state.uid || !document.documentElement.classList.contains("dentro")) return;
    try{ const { data, error } = await sb.rpc("es_socio"); if(!error && data === false) location.reload(); }catch(_){}
  }
  setInterval(() => { if(document.visibilityState === "visible"){ refreshAll(); comprobarAcceso(); } }, 30000);
  document.addEventListener("visibilitychange", () => { if(document.visibilityState === "visible"){ refreshAll(); comprobarAcceso(); } });

  function docRef(coll, id){
    return {
      id, path: coll + "/" + id,
      get: () => fetchDoc(coll, id),
      async set(data){
        const { error } = await sb.from("docs").upsert({ coll, id, data, updated_at: new Date().toISOString() });
        if(error) throw err("invalid_argument", error.message);
        notify(coll);
        // Al móvil solo llegan los anuncios del Mercadiño y los avisos de Inicio
        if(coll === "mercadillo" || (coll === "items" && data && data.section === "avisos")) sb.functions.invoke("smart-task", { body: { coll, id } }).catch(() => {});
      },
      async update(patch){
        const cur = await fetchDoc(coll, id);
        if(!cur.exists) throw err("invalid_argument", "El documento no existe");
        const data = { ...cur.data(), ...patch };
        const { error } = await sb.from("docs").update({ data, updated_at: new Date().toISOString() }).eq("coll", coll).eq("id", id);
        if(error) throw err("invalid_argument", error.message);
        notify(coll);
      },
      async delete(){
        const { error } = await sb.from("docs").delete().eq("coll", coll).eq("id", id);
        if(error) throw err("invalid_argument", error.message);
        notify(coll);
      },
      onSnapshot(next, onErr){
        return listen(coll + "/" + id, () => fetchDoc(coll, id).then(next, e => onErr && onErr(e)));
      }
    };
  }
  function newId(){ return Array.from(crypto.getRandomValues(new Uint8Array(10)), b => b.toString(16).padStart(2,"0")).join(""); }
  const db = {
    doc(path){ const { coll, id } = split(path); return docRef(coll, id); },
    collection(coll){
      return {
        path: coll,
        doc: (id) => docRef(coll, id || newId()),
        get: () => fetchColl(coll),
        async add(data){ const r = docRef(coll, newId()); await r.set(data); return r; },
        onSnapshot(next, onErr){ return listen(coll, () => fetchColl(coll).then(next, e => onErr && onErr(e))); }
      };
    }
  };

  const assets = {
    async upload(file, opts){
      const type = (opts && opts.type) || file.type || "application/octet-stream";
      const ext = ({ "image/jpeg":"jpg", "image/png":"png", "image/webp":"webp", "image/gif":"gif", "image/svg+xml":"svg", "application/pdf":"pdf" })[type] || "bin";
      if(file.size > 20 * 1024 * 1024) throw err("too_large", "Archivo demasiado grande");
      const name = newId() + newId().slice(0,12) + "." + ext;
      // Se lee el archivo antes de enviarlo: en Android, los elegidos desde Gmail o Drive a veces no se pueden leer
      let body;
      try{ body = new Blob([await file.arrayBuffer()], { type }); }
      catch(x){ throw err("unreadable", "No se puede leer el archivo"); }
      let res;
      for(let i = 0; i < 3; i++){
        try{ res = await sb.storage.from("archivos").upload(name, body, { contentType: type, upsert: false }); }
        catch(x){ res = { error: x }; }
        if(i > 0 && res.error && /exists|duplicate/i.test(String(res.error.message || ""))) res = { error: null };
        if(!res.error || !/fetch|network|load failed/i.test(String(res.error.message || res.error))) break;
        await new Promise(r => setTimeout(r, 1500 * (i + 1)));
      }
      if(res.error) throw err(/fetch|network|load failed/i.test(String(res.error.message || "")) ? "network" : "upstream_error", res.error.message);
      return { id: name, url: window.blobUrl(name), sizeBytes: file.size, contentType: type };
    },
    async delete(id){ if(!id || id === DEFAULT_LOGO) return { deleted:false }; await sb.storage.from("archivos").remove([id]); return { deleted:true }; },
    async list(){ return { assets: [], usage: {} }; }
  };
  // Los socios suben fotos solo a su carpeta socios/<su id>/ (lo controla Supabase)
  window.subirFotoSocio = async file => {
    const type = file.type || "image/jpeg";
    const ext = ({ "image/jpeg":"jpg", "image/png":"png", "image/webp":"webp", "image/gif":"gif" })[type];
    if(!ext) throw err("unsupported_type", "Solo fotos JPG, PNG, WEBP o GIF");
    if(file.size > 20 * 1024 * 1024) throw err("too_large", "Archivo demasiado grande");
    const name = "socios/" + state.uid + "/" + newId() + "." + ext;
    const { error } = await sb.storage.from("archivos").upload(name, file, { contentType: type, upsert: false });
    if(error) throw err("upstream_error", error.message);
    return { id: name, contentType: type };
  };

  let codigosCache = null;
  // Código con el que entró cada móvil (solo directiva): { user_id: { codigo, nombre } }
  window.codigosUsuarios = async () => {
    if(!state.directiva) return {};
    if(!codigosCache || Date.now() - codigosCache.t > 60000){
      const { data, error } = await sb.rpc("nombres_codigos");
      if(error) return codigosCache ? codigosCache.m : {};
      const m = {}; (data || []).forEach(r => { m[r.user_id] = r; });
      codigosCache = { t: Date.now(), m };
    }
    return codigosCache.m;
  };
  const user = {
    isOwner: async () => state.directiva,
    canEdit: async () => state.directiva,
    can: async () => null,
    id: async () => state.uid,
    name: async () => "",
    async profiles(ids){
      const out = {};
      if(state.directiva && ids.length){
        const { data } = await sb.from("docs").select("id,data").eq("coll","socios").in("id", ids);
        (data || []).forEach(r => out[r.id] = { id: r.id, name: (r.data && r.data.nombre) || "" });
      }
      // Si el socio no rellenó su nombre, se busca por el código con el que entró.
      // Si con ese mismo código otro móvil sí tiene «Mis datos», es el mismo socio en otro móvil (Marta, 19-nov)
      if(state.directiva && ids.some(id => !(out[id] && out[id].name))){
        try{
          const m = await window.codigosUsuarios();
          let conFicha = null;
          for(const id of ids){
            const c = m[id]; if(!c || (out[id] && out[id].name)) continue;
            if(!conFicha){ const { data } = await sb.from("docs").select("id").eq("coll","socios").limit(5000); conFicha = new Set((data || []).map(r => r.id)); }
            const otro = Object.keys(m).some(u => u !== id && m[u].codigo === c.codigo && conFicha.has(u));
            out[id] = { id, name: (c.nombre || "") + " (código " + c.codigo + (otro ? " · otro móvil" : "") + ")" };
          }
        }catch(_){}
      }
      ids.forEach(id => { if(!out[id]) out[id] = { id, name: "" }; });
      return out;
    }
  };

  window.claude = {
    use(name){
      return ready.then(() => name === "db" ? db : name === "user" ? user : name === "assets" ? (state.directiva ? assets : null) : null);
    }
  };

  /* ---------- pantalla de acceso ---------- */
  const css = `
  .acc-bg{position:fixed;inset:0;z-index:50;background:var(--bg);overflow:auto;display:flex;justify-content:center;
    padding:calc(24px + env(safe-area-inset-top,0px)) max(16px,env(safe-area-inset-right,0px)) calc(24px + env(safe-area-inset-bottom,0px)) max(16px,env(safe-area-inset-left,0px))}
  .acc{width:100%;max-width:440px;display:grid;gap:16px;align-content:start}
  .acc img{width:100%;max-width:360px;justify-self:center;background:#fff;border-radius:14px;padding:10px}
  .acc h1{font-family:var(--display);font-size:1.6rem;margin:0;color:var(--green);text-wrap:balance}
  .acc .tabs2{display:flex;gap:6px}.acc .tabs2 button{flex:1;border:1px solid var(--line);background:var(--surface);color:var(--ink);border-radius:999px;padding:8px;font:inherit;font-weight:700;cursor:pointer}
  .acc .tabs2 button[aria-pressed="true"]{background:var(--green);color:var(--surface);border-color:var(--green)}
  .acc-small{color:var(--muted);font-size:.9rem;margin:0}
  .inst{display:flex;align-items:center;gap:10px;flex-wrap:wrap;background:#e8efe9;color:#24413b;border:1px solid #c9d8cd;border-radius:14px;padding:10px 12px;margin:12px 0;font-size:.95rem}
  .inst img{width:40px;height:40px;border-radius:9px;background:#fff;object-fit:contain;flex:none}
  .inst p{flex:1 1 180px;margin:0;line-height:1.35}
  .inst .btn{flex:none}
  .inst .inst-x{background:none;border:0;font-size:1.2rem;line-height:1;color:#24413b;padding:6px;cursor:pointer}
  .pasos{margin:.4em 0 0;padding-left:1.3em;line-height:1.5}
  #sheet-root .sheet-bg{z-index:60} /* también por encima de la pantalla de entrada */
  .pasos li{margin:.25em 0}
  `;
  const style = document.createElement("style"); style.textContent = css; document.head.appendChild(style);

  function showLogin(msg){
    const el = document.createElement("div"); el.className = "acc-bg"; el.id = "acc";
    el.innerHTML = `<div class="acc">
      ${window.idiomaHTML ? idiomaHTML() : ""}
      <img src="logo.jpg" alt="Asociación de Vecinos Parque de Rosalía de Castro-Recatelo">
      <h1>App de socios</h1>
      <div class="tabs2"><button type="button" data-m="socio" aria-pressed="true">Soy socio/a</button><button type="button" data-m="dir" aria-pressed="false">Soy de la directiva</button></div>
      <form class="card" id="acc-socio" novalidate>
        <label for="acc-codigo">Tu código personal<input id="acc-codigo" value="${(()=>{try{return (localStorage.getItem("recatelo-codigo")||"").replace(/[^A-Z0-9]/g,"")}catch(_){return ""}})()}" autocomplete="off" autocapitalize="characters" placeholder="El que te ha mandado la directiva"></label>
        <p class="acc-small">Cada socio tiene su propio código. Solo hay que ponerlo una vez y no sirve para otras personas.</p>
        ${enApp() ? "" : bannerHTML(false)}
        <p class="err" id="acc-err1" hidden></p>
        <button class="btn">Entrar</button>
      </form>
      <form class="card" id="acc-dir" novalidate hidden>
        <label for="acc-email">Correo<input id="acc-email" type="email" autocomplete="username"></label>
        <label for="acc-pass">Contraseña<input id="acc-pass" type="password" autocomplete="current-password"></label>
        <p class="err" id="acc-err2" hidden></p>
        <button class="btn">Entrar como directiva</button>
      </form>
      ${msg ? `<div class="notice">${msg}</div>` : ""}
    </div>`;
    document.body.appendChild(el);
    activarBanner(el);
    el.querySelector(".tabs2").addEventListener("click", e => {
      const b = e.target.closest("[data-m]"); if(!b) return;
      el.querySelectorAll(".tabs2 button").forEach(x => x.setAttribute("aria-pressed", x === b));
      el.querySelector("#acc-socio").hidden = b.dataset.m !== "socio";
      el.querySelector("#acc-dir").hidden = b.dataset.m !== "dir";
    });
    el.querySelector("#acc-socio").addEventListener("submit", async e => {
      e.preventDefault();
      const er = el.querySelector("#acc-err1"); er.hidden = true;
      const code = el.querySelector("#acc-codigo").value.replace(/[^a-z0-9]/gi, "").toUpperCase();
      if(!code){ er.textContent = "Escribe el código de socio."; er.hidden = false; return; }
      const btn = e.target.querySelector("button"); btn.disabled = true; btn.textContent = "Entrando…";
      try{
        let { data: { session } } = await sb.auth.getSession();
        if(!session){ const r = await sb.auth.signInAnonymously(); if(r.error) throw r.error; }
        const { data: ok, error } = await sb.rpc("canjear_codigo", { codigo: code });
        if(error) throw error;
        if(ok !== "ok" && ok !== true){
          er.textContent = ok === "usado" ? "Ese código ya se ha usado en otro móvil. Pide uno nuevo a la directiva." : "Ese código no es correcto o ya no está activo. Pídeselo a la directiva.";
          er.hidden = false; btn.disabled = false; btn.textContent = "Entrar"; return;
        }
        try{ localStorage.setItem("recatelo-codigo", code); localStorage.removeItem("recatelo-fuera"); }catch(_){}
        await enter();
      }catch(x){ const det = String((x && (x.message || x.code)) || "").slice(0, 160); er.textContent = "No se ha podido entrar. Comprueba la conexión y vuelve a intentarlo." + (det ? " (Detalle: " + det + ")" : ""); er.hidden = false; btn.disabled = false; btn.textContent = "Entrar"; }
    });
    el.querySelector("#acc-dir").addEventListener("submit", async e => {
      e.preventDefault();
      const er = el.querySelector("#acc-err2"); er.hidden = true;
      const btn = e.target.querySelector("button"); btn.disabled = true; btn.textContent = "Entrando…";
      const { error } = await sb.auth.signInWithPassword({ email: el.querySelector("#acc-email").value.trim(), password: el.querySelector("#acc-pass").value });
      if(error){ er.textContent = "Correo o contraseña incorrectos."; er.hidden = false; btn.disabled = false; btn.textContent = "Entrar como directiva"; return; }
      try{ localStorage.removeItem("recatelo-fuera"); }catch(_){}
      await enter();
    });
  }

  async function enter(){
    const { data: { session } } = await sb.auth.getSession();
    if(!session) return showLogin();
    const [{ data: soc }, { data: dir }] = await Promise.all([sb.rpc("es_socio"), sb.rpc("es_directiva")]);
    if(!soc){ document.getElementById("acc") || showLogin(); return; }
    state.uid = session.user.id; state.directiva = !!dir; state.email = session.user.email || null;
    document.documentElement.classList.add("dentro");
    const acc = document.getElementById("acc"); if(acc) acc.remove();
    addTools();
    ponerBanner();
    readyResolve();
    // Recordatorios: el primer socio que abre la app cada día hace que se envíen los de mañana (cursos y reuniones)
    try{ const hoy = new Date().toISOString().slice(0,10); if(localStorage.getItem("recatelo-recordatorio") !== hoy) sb.functions.invoke("smart-task", { body: { accion: "recordatorios" } }).then(r => { if(r && r.data && !r.data.pronto) localStorage.setItem("recatelo-recordatorio", hoy); }).catch(() => {}); }catch(_){}
  }

  /* ---------- herramientas: instalar, ajustes de la directiva, salir ---------- */
  let installEvt = null;
  window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); installEvt = e; });
  window.addEventListener("appinstalled", () => { installEvt = null; document.querySelectorAll(".inst,#btn-instalar").forEach(x => x.remove()); });
  // Pasos para dejar el icono de la app en la pantalla del móvil, según el teléfono y el navegador
  function pasosInstalar(){
    const ua = navigator.userAgent;
    const ios = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const android = /android/i.test(ua);
    const dentro = /FBAN|FBAV|FB_IAB|Instagram|WhatsApp|Line\/|Telegram/i.test(ua);
    const ol = xs => `<ol class="pasos">${xs.map(x => `<li>${x}</li>`).join("")}</ol>`;
    let h = "";
    if(dentro) h += `<div class="notice">Ahora la tienes abierta dentro de otra app (WhatsApp, Facebook…). Pulsa los tres puntos y elige <b>«Abrir en el navegador»</b>${ios ? " o <b>«Abrir en Safari»</b>" : ""}. Luego sigue estos pasos.</div>`;
    if(ios && /CriOS|EdgiOS|FxiOS/i.test(ua)) h += `<h3>iPhone</h3>` + ol(["Pulsa el botón <b>Compartir</b> (el cuadrado con la flecha hacia arriba), arriba en la barra.", "Elige <b>«Añadir a pantalla de inicio»</b> y pulsa <b>Añadir</b>.", "Si no te sale esa opción, abre esta página en <b>Safari</b> y hazlo desde allí."]);
    else if(ios) h += `<h3>iPhone (Safari)</h3>` + ol(["Pulsa el botón <b>Compartir</b> (el cuadrado con la flecha hacia arriba). En los iPhone más nuevos, toca antes los tres puntos <b>···</b> de la barra.", "Baja en la lista y pulsa <b>«Añadir a pantalla de inicio»</b>.", "Deja activado <b>«Abrir como app web»</b> si te sale y pulsa <b>Añadir</b>."]);
    else if(android && /SamsungBrowser/i.test(ua)) h += `<h3>Android (Samsung Internet)</h3>` + ol(["Pulsa el menú <b>☰</b> de abajo a la derecha.", "Elige <b>«Añadir página a»</b> y luego <b>«Pantalla de inicio»</b>.", "Confirma con <b>Añadir</b>."]);
    else if(android && /Firefox/i.test(ua)) h += `<h3>Android (Firefox)</h3>` + ol(["Pulsa los tres puntos <b>⋮</b>.", "Elige <b>«Instalar»</b> o <b>«Añadir a pantalla de inicio»</b>.", "Confirma con <b>Añadir</b>."]);
    else if(android) h += `<h3>Android (Chrome)</h3>` + ol(["Pulsa los tres puntos <b>⋮</b> arriba a la derecha.", "Elige <b>«Instalar aplicación»</b> o <b>«Añadir a pantalla de inicio»</b>.", "Pulsa <b>Instalar</b>."]);
    else h += `<p class="body">Abre esta página en el móvil y pulsa aquí otra vez: te saldrán los pasos para tu teléfono.</p>` + `<h3>iPhone</h3>` + ol(["En Safari, pulsa <b>Compartir</b>.", "Elige <b>«Añadir a pantalla de inicio»</b>."]) + `<h3>Android</h3>` + ol(["En Chrome, pulsa los tres puntos <b>⋮</b>.", "Elige <b>«Instalar aplicación»</b>."]);
    h += `<p class="acc-small" style="margin-top:10px">El icono aparecerá en la pantalla del móvil con el logo de la asociación. Ábrela siempre desde ese icono${ios ? ". La primera vez tendrás que escribir ahí tu código de socio" : ""}.</p>`;
    return `<h2>Instalar la app en el móvil</h2>` + h;
  }
  async function instalar(){
    if(installEvt){
      const ev = installEvt; installEvt = null; ev.prompt();
      try{ const r = await ev.userChoice; if(r && r.outcome === "accepted") return document.querySelectorAll(".inst,#btn-instalar").forEach(x => x.remove()); }catch(_){}
      return;
    }
    sheet(pasosInstalar());
  }
  const enApp = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const bannerHTML = cerrable => `<div class="inst" role="region" aria-label="Instalar la app"><img src="icons/icon-192.png" alt=""><p><b>Instala la app en tu móvil</b> y tendrás su icono en la pantalla, como cualquier otra app.</p><button type="button" class="btn small" data-inst>Instalar</button>${cerrable ? `<button type="button" class="inst-x" data-inst-x aria-label="Ahora no">✕</button>` : ""}</div>`;
  function activarBanner(el){
    el.querySelectorAll("[data-inst]").forEach(b => b.addEventListener("click", e => { e.preventDefault(); instalar(); }));
    el.querySelectorAll("[data-inst-x]").forEach(b => b.addEventListener("click", () => { try{ localStorage.setItem("recatelo-inst-no", String(Date.now())); }catch(_){} b.closest(".inst").remove(); }));
  }
  function ponerBanner(){
    if(enApp() || document.querySelector("#inst-top")) return;
    let no = 0; try{ no = +localStorage.getItem("recatelo-inst-no") || 0; }catch(_){}
    if(Date.now() - no < 7 * 864e5) return; // si dijo «ahora no», se vuelve a ofrecer a la semana
    const m = document.getElementById("main"); if(!m) return;
    const d = document.createElement("div"); d.id = "inst-top"; d.innerHTML = bannerHTML(true);
    m.parentNode.insertBefore(d, m); activarBanner(d);
  }
  function addTools(){
    const f = document.querySelector("footer"); if(!f || document.getElementById("tools")) return;
    const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
    const t = document.createElement("div"); t.id = "tools"; t.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:10px";
    t.innerHTML = `${standalone ? "" : `<button class="btn ghost small" id="btn-instalar">Instalar la app en el móvil</button>`}
      <button class="btn ghost small" id="btn-avisos" hidden>Activar notificaciones</button>
      ${state.directiva ? `<button class="btn ghost small" id="btn-codigo">Códigos de socios</button><button class="btn ghost small" id="btn-sinact">Socios sin activar la app</button><button class="btn ghost small" id="btn-clave">Cambiar contraseña</button>` : ""}
      <button class="btn ghost small" id="btn-buscar">🔍 Buscar</button>
      <button class="btn ghost small" id="btn-salir">Cerrar sesión</button>`;
    f.appendChild(t);
    pintarAvisos();
    t.addEventListener("click", async e => {
      if(e.target.id === "btn-buscar"){ if(typeof go === "function") go("buscar"); return; }
      if(e.target.id === "btn-instalar"){
        instalar();
      }
      if(e.target.id === "btn-salir"){
        // Socios: se guarda la sesión y el código para volver a entrar con un toque; la directiva sí cierra del todo
        if(state.directiva){ try{ localStorage.removeItem("recatelo-fuera"); }catch(_){} await sb.auth.signOut(); }
        else{ try{ localStorage.setItem("recatelo-fuera", "1"); }catch(_){} }
        location.reload();
      }
      if(e.target.id === "btn-codigo") codigos();
      if(e.target.id === "btn-sinact") sinActivar();
      if(e.target.id === "btn-avisos") cambiarAvisos(e.target);
      if(e.target.id === "btn-clave") cambiarClave();
    });
  }

  function cambiarClave(){
    sheet(`<h2>Cambiar la contraseña de la directiva</h2><p class="body">La nueva contraseña sirve para todos los que entran con el correo de la directiva. Avisad a quien la use.</p>
      <label class="field"><span>Contraseña actual</span><input id="cl-0" type="password" autocomplete="current-password"></label>
      <label class="field"><span>Nueva contraseña (mínimo 8 caracteres)</span><input id="cl-1" type="password" autocomplete="new-password"></label>
      <label class="field"><span>Repítela</span><input id="cl-2" type="password" autocomplete="new-password"></label>
      <p class="err" id="cl-err" hidden></p><div class="row-actions"><button class="btn" id="cl-ok">Guardar contraseña</button></div>`, r => {
      r.querySelector("#cl-ok").onclick = async () => {
        const a = r.querySelector("#cl-1").value, b = r.querySelector("#cl-2").value, er = r.querySelector("#cl-err");
        er.hidden = true;
        if(a.length < 8){ er.textContent = "Tiene que tener al menos 8 caracteres."; er.hidden = false; return; }
        if(a !== b){ er.textContent = "Las dos contraseñas no coinciden."; er.hidden = false; return; }
        const { error: mal } = await sb.auth.signInWithPassword({ email: state.email, password: r.querySelector("#cl-0").value });
        if(mal){ er.textContent = "La contraseña actual no es correcta."; er.hidden = false; return; }
        const { error } = await sb.auth.updateUser({ password: a });
        if(error){ er.textContent = "No se ha podido cambiar. (Detalle: " + error.message + ")"; er.hidden = false; return; }
        sheet(`<h2>Contraseña cambiada</h2><p class="body">A partir de ahora, la directiva entra con la contraseña nueva.</p>`);
      };
    });
  }

  /* ---------- notificaciones al móvil ---------- */
  const pushOk = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  async function suscripcion(){ const reg = await navigator.serviceWorker.ready; return reg.pushManager.getSubscription(); }
  async function pintarAvisos(){
    const b = document.getElementById("btn-avisos"); if(!b) return;
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent), standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
    if(!pushOk() && !(ios && !standalone)) return;
    b.hidden = false;
    const s = pushOk() ? await suscripcion().catch(() => null) : null;
    b.textContent = s && Notification.permission === "granted" ? "🔔 Notificaciones activadas" : "Activar notificaciones";
  }
  function claveBytes(b64){ const s = atob((b64 + "=".repeat((4 - b64.length % 4) % 4)).replace(/-/g, "+").replace(/_/g, "/")); return Uint8Array.from(s, c => c.charCodeAt(0)); }
  async function cambiarAvisos(b){
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent), standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
    if(!pushOk() || (ios && !standalone)) return sheet(`<h2>Notificaciones en iPhone</h2><p class="body">En iPhone, las notificaciones solo funcionan con la app instalada.\n1. Abre esta página en Safari.\n2. Pulsa Compartir (el cuadrado con la flecha) y elige “Añadir a pantalla de inicio”.\n3. Abre la app desde el icono nuevo y pulsa “Activar notificaciones”.</p>`);
    const actual = await suscripcion().catch(() => null);
    // Quien marcó en protección de datos que no quiere avisos no los recibe hasta que cambie esa casilla
    if(!(actual && Notification.permission === "granted") && window.sinAvisos && window.sinAvisos())
      return sheet(`<h2>Has elegido no recibir avisos</h2><p class="body">En Protección de datos marcaste que no quieres recibir avisos de la asociación. Si ahora sí los quieres, marca esa casilla en Protección de datos, guarda, y vuelve a pulsar aquí.</p>`);
    if(actual && Notification.permission === "granted"){
      return sheet(`<h2>Notificaciones activadas</h2><p class="body">Te avisaremos en este móvil cuando la directiva publique algo, cuando haya un anuncio nuevo en el Mercadiño y el día antes de cada curso o reunión.</p><div class="row-actions"><button class="btn ghost" id="av-off">Desactivar en este móvil</button></div>`, r => {
        r.querySelector("#av-off").onclick = async () => { await sb.rpc("quitar_movil", { endpoint: actual.endpoint }).catch(() => {}); await actual.unsubscribe().catch(() => {}); r.innerHTML = ""; pintarAvisos(); };
      });
    }
    b.disabled = true; const txt = b.textContent; b.textContent = "Activando…";
    try{
      const perm = await Notification.requestPermission();
      if(perm !== "granted") throw new Error("permiso");
      const { data, error } = await sb.functions.invoke("smart-task", { body: { accion: "clave" } });
      if(error || !data || !data.clave) throw new Error("clave");
      const reg = await navigator.serviceWorker.ready;
      const s = actual || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: claveBytes(data.clave) });
      const { data: ok } = await sb.rpc("guardar_movil", { sub: s.toJSON() });
      if(!ok) throw new Error("guardar");
      sheet(`<h2>¡Listo!</h2><p class="body">Te avisaremos en este móvil cuando la directiva publique algo, cuando haya un anuncio nuevo en el Mercadiño y el día antes de cada curso o reunión.</p>`);
    }catch(x){
      sheet(x.message === "permiso"
        ? `<h2>Notificaciones bloqueadas</h2><p class="body">El móvil no ha dado permiso. Para activarlas, entra en los ajustes del navegador o del móvil, busca esta app y permite las notificaciones. Después vuelve a pulsar el botón.</p>`
        : `<h2>No se han podido activar</h2><p class="body">Comprueba la conexión y vuelve a intentarlo dentro de un rato.</p>`);
    }
    b.disabled = false; b.textContent = txt; pintarAvisos();
  }
  const escH = v => String(v == null ? "" : v).replace(/[&<>"]/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" })[c]);
  const appUrl = () => location.origin + location.pathname.replace(/index\.html$/, "");
  const mensaje = (nombre, codigo) => `Hola, ${nombre}. Este es tu acceso personal a la app de socios de la Asociación de Vecinos Parque de Rosalía de Castro-Recatelo.\n\n1. Abre: ${appUrl()}\n2. Pulsa "Soy socio/a" y escribe tu código: ${codigo}\n\nEl código es solo para ti y no sirve para otras personas.`;
  window.cargarAvisosActivados = async (el) => {
    const { data, error } = await sb.rpc("avisos_activados");
    if(!el.isConnected) return;
    if(error){ el.innerHTML = `<p class="body">No se puede mostrar todavía. Falta ejecutar en Supabase el archivo supabase-avisos-activados.sql.</p>`; return; }
    const clave = v => String(v || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    const lista = (Array.isArray(data) ? data : []).slice().sort((a, b) => clave(a.nombre).localeCompare(clave(b.nombre)));
    const con = lista.filter(k => k.moviles > 0), sin = lista.filter(k => !k.moviles);
    const fecha = d => d ? new Date(d).toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" }) : "";
    const fila = (k, extra) => `<li style="border-top:1px solid var(--line);padding:8px 0"><strong>${escH(k.nombre)}</strong><br><span class="acc-small">${extra}</span></li>`;
    el.innerHTML = `<section class="card"><h3>Con los avisos activados (${con.length})</h3><ul style="list-style:none;margin:0;padding:0">${con.map(k => fila(k, (k.moviles > 1 ? k.moviles + " móviles" : "1 móvil") + (k.desde ? " · desde el " + fecha(k.desde) : ""))).join("") || `<li class="acc-small">Nadie todavía.</li>`}</ul></section>
      <section class="card"><h3>Sin activar los avisos (${sin.length})</h3><ul style="list-style:none;margin:0;padding:0">${sin.map(k => fila(k, "Código " + escH(k.codigo))).join("") || `<li class="acc-small">Todos los socios los tienen activados.</li>`}</ul></section>`;
  };
  let bqBuscar = "";
  window.cargarBloqueos = async (el, buscar) => {
    if(buscar === undefined) buscar = bqBuscar; else bqBuscar = buscar;
    const { data, error } = await sb.rpc("listar_codigos");
    if(!el.isConnected) return;
    if(error){ el.innerHTML = `<p class="body">No se puede mostrar la lista de códigos ahora mismo. Inténtalo de nuevo en un rato.</p>`; return; }
    const clave = v => String(v || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    const q = clave(buscar || "").trim();
    const todos = (Array.isArray(data) ? data : []).slice().sort((a, b) => clave(a.nombre).localeCompare(clave(b.nombre)));
    const lista = q ? todos.filter(k => clave(k.nombre).includes(q) || clave(k.codigo).includes(q)) : todos;
    const act = lista.filter(k => k.activo), blo = lista.filter(k => !k.activo);
    const fila = (k, boton) => `<li style="display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;justify-content:space-between;border-top:1px solid var(--line);padding:8px 0">
        <span><strong>${escH(k.nombre)}</strong><br><span class="acc-small">Código ${escH(k.codigo)}${k.activo ? (k.usos ? " · en uso" : " · sin usar todavía") : " · bloqueado"}</span></span>${boton}</li>`;
    el.innerHTML = `<label for="bq-cod">Buscar por nombre o código<input id="bq-cod" autocomplete="off" value="${escH(buscar || "")}"></label>
      <div id="bq-msg"></div>
      <section class="card"><h3>Con acceso (${act.length})</h3><ul style="list-style:none;margin:0;padding:0">${act.map(k => fila(k, `<button class="btn small" data-bloq="${escH(k.codigo)}" data-n="${escH(k.nombre)}">Bloquear</button>`)).join("") || `<li class="acc-small">${q ? "Nadie con ese nombre." : "No hay códigos con acceso."}</li>`}</ul></section>
      <section class="card"><h3>Bloqueados (${blo.length})</h3><ul style="list-style:none;margin:0;padding:0">${blo.map(k => fila(k, `<button class="btn ghost small" data-desbloq="${escH(k.codigo)}" data-n="${escH(k.nombre)}">Desbloquear</button>`)).join("") || `<li class="acc-small">${q ? "Nadie con ese nombre." : "No hay ningún código bloqueado."}</li>`}</ul></section>`;
    const inp = el.querySelector("#bq-cod");
    let t; inp.oninput = () => { clearTimeout(t); t = setTimeout(() => { window.cargarBloqueos(el, inp.value).then(() => { const i = el.querySelector("#bq-cod"); if(i){ i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }); }, 250); };
    el.querySelectorAll("[data-bloq]").forEach(b => b.onclick = async () => {
      if(!confirm(`¿Bloquear el código de ${b.dataset.n}? Dejará de poder entrar en la app al momento.`)) return;
      const { error } = await sb.rpc("quitar_codigo", { codigo: b.dataset.bloq });
      if(error){ el.querySelector("#bq-msg").innerHTML = `<div class="notice">No se ha podido bloquear. Inténtalo de nuevo.</div>`; return; }
      window.cargarBloqueos(el, inp.value);
    });
    el.querySelectorAll("[data-desbloq]").forEach(b => b.onclick = async () => {
      if(!confirm(`¿Desbloquear el código de ${b.dataset.n}? Podrá volver a entrar en la app.`)) return;
      const { data: ok, error } = await sb.rpc("activar_codigo", { codigo: b.dataset.desbloq });
      if(error || !ok){ el.querySelector("#bq-msg").innerHTML = `<div class="notice">No se ha podido desbloquear. Si es la primera vez, falta pegar en Supabase el texto supabase-desbloquear-codigos.sql.</div>`; return; }
      window.cargarBloqueos(el, inp.value);
    });
  };
  // Pestaña Mi cuenta > «Sin activar la app» (solo directiva)
  window.cargarSinActivar = async (el) => {
    const { data, error } = await sb.rpc("listar_codigos");
    if(!el.isConnected) return;
    if(error){ el.innerHTML = `<p class="body">No se puede mostrar la lista ahora mismo. Inténtalo de nuevo en un rato.</p>`; return; }
    const clave = v => String(v || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    const faltan = (Array.isArray(data) ? data : []).filter(k => k.activo && !k.usos).sort((a, b) => clave(a.nombre).localeCompare(clave(b.nombre)));
    const filas = faltan.map(k => `<li style="display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;justify-content:space-between;border-top:1px solid var(--line);padding:8px 0">
        <span><strong>${escH(k.nombre)}</strong><br><span class="acc-small">Código ${escH(k.codigo)}</span></span>
        <button class="btn ghost small" data-wa="${escH(k.codigo)}" data-n="${escH(k.nombre)}">Reenviar por WhatsApp</button></li>`).join("");
    el.innerHTML = `<section class="card"><h3>Sin activar la app (${faltan.length})</h3><ul style="list-style:none;margin:0;padding:0">${filas || `<li class="acc-small">Todos los socios con código han activado la app.</li>`}</ul></section>`;
    el.querySelectorAll("[data-wa]").forEach(b => b.onclick = () => window.open("https://wa.me/?text=" + encodeURIComponent(mensaje(b.dataset.n, b.dataset.wa)), "_blank", "noopener"));
  };
  // Pestaña Asamblea 15 diciembre (solo directiva): un botón de WhatsApp privado por cada socio con código activo y teléfono en Mis datos
  window.cargarAsambleaWA = async (el, msg) => {
    const [r1, r2, r3] = await Promise.all([sb.rpc("nombres_codigos"), sb.rpc("listar_codigos"), sb.from("docs").select("id,data").eq("coll", "socios").limit(2000)]);
    if(!el.isConnected) return;
    if(r1.error || r2.error || r3.error){ el.innerHTML = `<p class="body">${window.IDIOMA === "gl" ? "Non se pode mostrar a lista agora mesmo. Proba de novo nun anaco." : "No se puede mostrar la lista ahora mismo. Inténtalo de nuevo en un rato."}</p>`; return; }
    const G = window.IDIOMA === "gl";
    const ficha = {}; (r3.data || []).forEach(d => { ficha[d.id] = d.data || {}; });
    const tel = t => { let n = String(t || "").replace(/\D/g, ""); if(n.startsWith("0034")) n = n.slice(2); if(n.length === 9 && /^[6789]/.test(n)) n = "34" + n; return n.length >= 11 ? n : ""; };
    const usuarios = {}; (r1.data || []).forEach(u => { (usuarios[u.codigo] = usuarios[u.codigo] || []).push(u.user_id); });
    const clave = v => String(v || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
    const activos = (Array.isArray(r2.data) ? r2.data : []).filter(k => k.activo).sort((a, b) => clave(a.nombre).localeCompare(clave(b.nombre)));
    // Nunca sale nadie con un código bloqueado, aunque haya entrado con el código de otra persona (Marta, 1-dic: «Bloquea a Igor»)
    const normN = v => clave(v).replace(/[^a-z0-9ñ]+/g, " ").trim();
    const bloqueados = (Array.isArray(r2.data) ? r2.data : []).filter(k => !k.activo).map(k => normN(k.nombre)).filter(Boolean);
    const esBloqueado = n => { n = normN(n); return !!n && bloqueados.some(b => b === n || (b.split(" ")[0] === n.split(" ")[0] && (b.split(" ")[1] || "") === (n.split(" ")[1] || ""))); };
    const vistos = new Set(), con = [], sin = [];
    activos.forEach(k => {
      const tels = []; (usuarios[k.codigo] || []).forEach(uid => { const f = ficha[uid] || {}, n = tel(f.telefono); if(esBloqueado(f.nombre)) return; if(n && !vistos.has(n)){ vistos.add(n); tels.push({ n, nombre: f.nombre || k.nombre }); } });
      if(tels.length) tels.forEach(t => con.push({ k, ...t })); else sin.push(k);
    });
    const hecho = n => { try{ return !!localStorage.getItem("recatelo-asamblea-wa-" + n); }catch(_){ return false; } };
    const fila = x => `<li style="display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;justify-content:space-between;border-top:1px solid var(--line);padding:8px 0">
        <span><strong>${escH(x.nombre)}</strong><br><span class="acc-small">+${escH(x.n)}</span></span>
        <a class="btn small" style="background:${hecho(x.n) ? "var(--muted)" : "#1f8a4c"};border-color:transparent;color:#fff" href="https://wa.me/${escH(x.n)}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener" data-asamtel="${escH(x.n)}">${hecho(x.n) ? (G ? "✓ Enviado · outra vez" : "✓ Enviado · otra vez") : "Enviar por WhatsApp"}</a></li>`;
    el.innerHTML = `<section class="card"><h3>${G ? "Enviar a cada socio por WhatsApp privado" : "Enviar a cada socio por WhatsApp privado"} (${con.length})</h3><p class="meta" style="margin:0 0 6px">${G ? "Só o ve a directiva. Socios con código activo e teléfono en «Os meus datos». Ao tocar ábrese o seu chat coa mensaxe escrita; só tes que darlle a enviar. Os que xa tocaches quedan en gris." : "Solo lo ve la directiva. Socios con código activo y teléfono en «Mis datos». Al tocar se abre su chat con el mensaje escrito; solo tienes que darle a enviar. Los que ya tocaste quedan en gris."}</p><ul style="list-style:none;margin:0;padding:0">${con.map(fila).join("") || `<li class="acc-small">${G ? "Ninguén ten teléfono aínda." : "Nadie tiene teléfono todavía."}</li>`}</ul></section>
      ${sin.length ? `<section class="card"><h3>${G ? "Con código activo pero sen teléfono" : "Con código activo pero sin teléfono"} (${sin.length})</h3><ul style="list-style:none;margin:0;padding:0">${sin.map(k => `<li style="border-top:1px solid var(--line);padding:6px 0"><strong>${escH(k.nombre)}</strong> <span class="acc-small">· ${G ? "código" : "código"} ${escH(k.codigo)}</span></li>`).join("")}</ul></section>` : ""}`;
    el.querySelectorAll("[data-asamtel]").forEach(b => b.addEventListener("click", () => { try{ localStorage.setItem("recatelo-asamblea-wa-" + b.dataset.asamtel, "1"); }catch(_){} b.style.background = "var(--muted)"; b.textContent = G ? "✓ Enviado · outra vez" : "✓ Enviado · otra vez"; }));
  };
  // Pestaña Mi cuenta > «Códigos compartidos» (solo directiva): quién entró con el código de otro
  window.cargarCompartidos = async (el) => {
    const [r1, r2, r3] = await Promise.all([sb.rpc("nombres_codigos"), sb.rpc("listar_codigos"), sb.from("docs").select("id,data").eq("coll", "socios").limit(2000)]);
    if(!el.isConnected) return;
    if(r1.error || r2.error){ el.innerHTML = `<p class="body">No se puede mostrar todavía. Falta pegar en Supabase el texto supabase-nombres-codigos.sql.</p>`; return; }
    const norm = v => String(v || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9ñ]+/g, " ").trim();
    const parecido = (a, b) => { if(!a || !b) return false; if(a === b || a.includes(b) || b.includes(a)) return true;
      const x = a.split(" "), y = b.split(" "); return x.length > 1 && y.length > 1 && x[0] === y[0] && x[1] === y[1]; };
    const ficha = {}; (r3.data || []).forEach(d => { ficha[d.id] = (d.data && d.data.nombre) || ""; });
    const porCodigo = {}; (r1.data || []).forEach(u => { (porCodigo[u.codigo] = porCodigo[u.codigo] || { codigo: u.codigo, titular: u.nombre, gente: [] }).gente.push(ficha[u.user_id] || ""); });
    const sin = (r2.data || []).filter(k => k.activo && !k.usos);
    // 1) Socios «sin activar» cuyo nombre aparece en Mis datos de alguien que entró con otro código
    const encontrados = [];
    sin.forEach(k => { const n = norm(k.nombre);
      Object.values(porCodigo).forEach(c => c.gente.forEach(g => { if(c.codigo !== k.codigo && parecido(n, norm(g))) encontrados.push({ k, c, g }); })); });
    // 2) Códigos usados por personas distintas (nombres en Mis datos que no se parecen entre sí ni al titular)
    const distintos = Object.values(porCodigo).map(c => {
      const t = norm(c.titular), otros = [];
      c.gente.filter(Boolean).forEach(g => { const n = norm(g); if(!parecido(n, t) && !otros.some(o => parecido(norm(o), n))) otros.push(g); });
      return { c, otros, sinDatos: c.gente.filter(g => !g).length };
    }).filter(x => x.otros.length);
    const clave = v => norm(v);
    const sinRellenar = Object.values(porCodigo).filter(c => c.gente.some(g => !g)).sort((a, b) => clave(a.titular).localeCompare(clave(b.titular)));
    encontrados.sort((a, b) => clave(a.k.nombre).localeCompare(clave(b.k.nombre)));
    distintos.sort((a, b) => clave(a.c.titular).localeCompare(clave(b.c.titular)));
    const li = h => `<li style="border-top:1px solid var(--line);padding:8px 0">${h}</li>`;
    el.innerHTML = `<section class="card"><h3>Sin activar, pero entraron con otro código (${encontrados.length})</h3><ul style="list-style:none;margin:0;padding:0">${encontrados.map(e => li(`<strong>${escH(e.k.nombre)}</strong><br><span class="acc-small">Su código ${escH(e.k.codigo)} está sin usar. Entró con el código de ${escH(e.c.titular)} (${escH(e.c.codigo)}) y en Mis datos puso «${escH(e.g)}».</span>`)).join("") || `<li class="acc-small">No hay ninguno.</li>`}</ul></section>
      <section class="card"><h3>Códigos que usan personas distintas (${distintos.length})</h3><ul style="list-style:none;margin:0;padding:0">${distintos.map(d => li(`<strong>Código de ${escH(d.c.titular)}</strong> (${escH(d.c.codigo)})<br><span class="acc-small">También entró: ${d.otros.map(escH).join(", ")}${d.sinDatos ? ` · ${d.sinDatos} móvil${d.sinDatos > 1 ? "es" : ""} sin rellenar Mis datos` : ""}</span>`)).join("") || `<li class="acc-small">No hay ninguno.</li>`}</ul></section>
      <section class="card"><h3>Entraron pero no rellenaron «Mis datos» (${sinRellenar.length})</h3><ul style="list-style:none;margin:0;padding:0">${sinRellenar.map(c => li(`<strong>Código de ${escH(c.titular)}</strong> (${escH(c.codigo)})<br><span class="acc-small">${c.gente.filter(g => !g).length} móvil${c.gente.filter(g => !g).length > 1 ? "es" : ""} sin datos${c.gente.some(Boolean) ? " · en otro móvil con este código sí rellenaron los datos" : " · nadie con este código ha rellenado los datos"}</span>`)).join("") || `<li class="acc-small">No hay ninguno.</li>`}</ul></section>
      <p class="acc-small">Si alguien no rellenó «Mis datos» no se puede saber quién es. Un mismo nombre en dos móviles es la misma persona (por ejemplo, al cambiar a recatelo.es), no una pareja.</p>`;
  };
  async function sinActivar(){
    const { data: lista } = await sb.rpc("listar_codigos");
    const clave = v => String(v || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    const faltan = (lista || []).filter(k => k.activo && !k.usos).sort((a, b) => clave(a.nombre).localeCompare(clave(b.nombre)));
    const filas = faltan.map(k => `<li style="display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;justify-content:space-between;border-top:1px solid var(--line);padding:8px 0">
        <span><strong>${escH(k.nombre)}</strong><br><span class="acc-small">Código ${escH(k.codigo)}</span></span>
        <button class="btn ghost small" data-wa="${escH(k.codigo)}" data-n="${escH(k.nombre)}">Reenviar por WhatsApp</button></li>`).join("");
    sheet(`<h2>Socios sin activar la app (${faltan.length})</h2>
      <p class="body">Solo lo ve la directiva. Son los socios que tienen código pero todavía no han entrado en la app.</p>
      <ul style="list-style:none;margin:0;padding:0">${filas || `<li class="acc-small">Todos los socios con código han activado la app.</li>`}</ul>`, root => {
      root.querySelectorAll("[data-wa]").forEach(b => b.onclick = () => window.open("https://wa.me/?text=" + encodeURIComponent(mensaje(b.dataset.n, b.dataset.wa)), "_blank", "noopener"));
    });
  }
  async function codigos(aviso){
    const { data: lista } = await sb.rpc("listar_codigos");
    const filas = (lista || []).map(k => `<li style="display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;justify-content:space-between;border-top:1px solid var(--line);padding:8px 0">
        <span><strong>${escH(k.nombre)}</strong><br><span class="acc-small">${escH(k.codigo)} · ${!k.activo ? "sin acceso" : k.usos ? (k.max_usos > 1 ? "en uso (" + k.usos + " de " + k.max_usos + " móviles)" : "en uso en su móvil") : "sin usar todavía"}</span></span>
        <span style="display:flex;flex-wrap:wrap;gap:6px">${k.activo ? `<button class="btn ghost small" data-wa="${escH(k.codigo)}" data-n="${escH(k.nombre)}">WhatsApp</button><button class="btn ghost small" data-quitar="${escH(k.codigo)}" data-n="${escH(k.nombre)}">Quitar acceso</button>` : ""}<button class="btn ghost small" data-borrar="${escH(k.codigo)}" data-n="${escH(k.nombre)}">Borrar</button></span>
      </li>`).join("");
    sheet(`<h2>Códigos de socios</h2>
      <p class="body">Cada socio tiene un solo código. Sirve en dos sitios como mucho (por ejemplo, el navegador y la app instalada del mismo móvil). Si un socio cambia de móvil, quítale el acceso y créale uno nuevo.</p>
      ${aviso || ""}
      <label for="cod-nombre">Nombre del socio<input id="cod-nombre" autocomplete="off"></label><p class="err" id="cod-err" hidden></p>
      <div class="row-actions"><button class="btn" id="cod-crear">Crear código</button></div>
      <ul style="list-style:none;margin:0;padding:0">${filas || `<li class="acc-small">Todavía no hay códigos.</li>`}</ul>`, root => {
      root.querySelector("#cod-crear").onclick = async () => {
        const n = root.querySelector("#cod-nombre").value.trim(); const er = root.querySelector("#cod-err");
        if(n.length < 2){ er.textContent = "Escribe el nombre del socio."; er.hidden = false; return; }
        // Un solo código por socio: si ya tiene uno con acceso, no se crea otro
        const clave = v => String(v || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
        const ya = (lista || []).find(k => k.activo && clave(k.nombre) === clave(n));
        if(ya){ er.textContent = `${ya.nombre} ya tiene su código (${ya.codigo}). Si ha cambiado de móvil, pulsa «Quitar acceso» en su código y crea uno nuevo.`; er.hidden = false; return; }
        const { data: c } = await sb.rpc("crear_codigo", { nombre: n });
        if(!c){ er.textContent = "No se ha podido crear. Inténtalo de nuevo."; er.hidden = false; return; }
        codigos(`<div class="notice">Código de <strong>${escH(n)}</strong>: <strong>${escH(c)}</strong><br><a class="btn small" style="margin-top:8px" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(mensaje(n, c))}">Enviar por WhatsApp</a></div>`);
      };
      root.querySelectorAll("[data-wa]").forEach(b => b.onclick = () => window.open("https://wa.me/?text=" + encodeURIComponent(mensaje(b.dataset.n, b.dataset.wa)), "_blank", "noopener"));
      root.querySelectorAll("[data-quitar]").forEach(b => b.onclick = async () => {
        if(!confirm(`¿Quitar el acceso a ${b.dataset.n}? Dejará de poder entrar en la app.`)) return;
        await sb.rpc("quitar_codigo", { codigo: b.dataset.quitar }); codigos();
      });
      root.querySelectorAll("[data-borrar]").forEach(b => b.onclick = async () => {
        if(!confirm(`¿Borrar el código ${b.dataset.borrar} de ${b.dataset.n}? Dejará de funcionar y desaparecerá de la lista.`)) return;
        const { data: ok, error } = await sb.rpc("borrar_codigo", { codigo: b.dataset.borrar });
        if(error || !ok) return codigos(`<div class="notice">No se ha podido borrar. Si es la primera vez, falta pegar en Supabase el texto supabase-borrar-codigos.sql.</div>`);
        codigos();
      });
    });
  }
  function sheet(html, after){
    const r = document.getElementById("sheet-root");
    r.innerHTML = `<div class="sheet-bg" id="sheet-bg"><div class="sheet">${html}<div class="row-actions"><button class="btn ghost" id="sh-close">Cerrar</button></div></div></div>`;
    r.querySelector("#sh-close").onclick = () => r.innerHTML = "";
    r.querySelector("#sheet-bg").addEventListener("click", e => { if(e.target.id === "sheet-bg") r.innerHTML = ""; });
    if(after) after(r);
  }

  if("serviceWorker" in navigator){
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").then(r => r.update()).catch(() => {}));
    // Aunque el socio deje la app abierta, se busca versión nueva al volver a ella y cada 15 minutos
    const buscarVersion = () => navigator.serviceWorker.getRegistration().then(r => r && r.update()).catch(() => {});
    document.addEventListener("visibilitychange", () => { if(document.visibilityState === "visible") buscarVersion(); });
    setInterval(() => { if(document.visibilityState === "visible") buscarVersion(); }, 15 * 60 * 1000);
    // Cuando llega una versión nueva de la app, se recarga sola una vez (si está escribiendo, espera a que termine)
    const habia = !!navigator.serviceWorker.controller; let recargada = false;
    const escribiendoAhora = () => { const a = document.activeElement; return !!(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)); };
    const recargar = () => {
      if(recargada) return;
      if(escribiendoAhora() || document.querySelector("#sheet-root .sheet")){ setTimeout(recargar, 5000); return; }
      recargada = true; location.reload();
    };
    navigator.serviceWorker.addEventListener("controllerchange", () => { if(habia) recargar(); });
  }
  if(!configured){
    showLogin("Falta conectar la base de datos (config.js).");
  } else {
    sb.auth.getSession().then(({ data: { session } }) => { let fuera = false; try{ fuera = localStorage.getItem("recatelo-fuera") === "1"; }catch(_){} session && !fuera ? enter() : showLogin(); });
  }
})();
