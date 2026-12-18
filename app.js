/* ============================================================
   EFM Lite — gare e convocazioni di Easy Football Manager dal telefono
   - a ogni apertura: accesso Google + PIN dell'app del PC
   - i dati arrivano da Google Drive (EFM_lite.efm, cifrato con il PIN),
     vengono decifrati e tenuti SOLO in memoria: sul telefono non si salva nulla
   - le gare create o modificate tornano al PC come file cifrati
     (EFM_dal_telefono_*.efm) nella stessa cartella di Drive
   ============================================================ */
"use strict";

const VERSIONE = "2.6.2";
const CLIENT_ID = "214816832496-4aljuon9t9dpb7usqstupk0gs27utf2k.apps.googleusercontent.com";
const SCOPE = "https://www.googleapis.com/auth/drive";
const DRIVE = "https://www.googleapis.com/drive/v3";
const UPLOAD = "https://www.googleapis.com/upload/drive/v3";
const LITE_FILE = "EFM_lite.efm";
const TEL_PREF = "EFM_dal_telefono_";
const MAGIC = "EFMLITE1";
const BLOCCO_MINUTI = 5;          // in background per più di 5 minuti: si richiudono i dati

/* ---------- utilità ---------- */
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ICO = {"home":"<path d=\"M3 11 12 3l9 8\"/><path d=\"M5 10v10h14V10\"/>","palla":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"m12 7.5 4 3-1.5 4.5h-5L8 10.5Z\"/>","coppa":"<path d=\"M8 4h8v5a4 4 0 0 1-8 0Z\"/><path d=\"M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 21h8M9 17h6\"/>","amichevole":"<path d=\"m3 11 4-4 3 2 2-1 3 1 6 5-3 3\"/><path d=\"m7 7-4 4 3 3M10 14l2 2M12 12l3 3M14 10l3 3\"/>","calendario":"<rect x=\"3.5\" y=\"5\" width=\"17\" height=\"15.5\" rx=\"2\"/><path d=\"M3.5 10h17M8 3v4M16 3v4\"/>","torta":"<path d=\"M4 20h16v-7H4Z\"/><path d=\"M4 15.5c2 1.5 4 1.5 5.3 0s4-1.5 5.4 0 4 1.5 5.3 0M8 13v-3M12 13v-3M16 13v-3M8 7.5v-.01M12 7.5v-.01M16 7.5v-.01\"/>","salva":"<path d=\"M5 4h11l3 3v13H5Z\"/><path d=\"M8 4v5h7V4M8 20v-6h8v6\"/>","indietro":"<path d=\"M19 12H5M11 6l-6 6 6 6\"/>","sblocca":"<rect x=\"5\" y=\"11\" width=\"14\" height=\"10\" rx=\"2\"/><path d=\"M8 11V7a4 4 0 0 1 7.5-2\"/>","nuvola":"<path d=\"M7 18a5 5 0 0 1-.8-9.9A6 6 0 0 1 17.7 9 4.5 4.5 0 0 1 17 18Z\"/>","nuvolaGiu":"<path d=\"M7 17a5 5 0 0 1-.8-9.9A6 6 0 0 1 17.7 8 4.5 4.5 0 0 1 17.5 17\"/><path d=\"M12 11v9M8.5 16.5 12 20l3.5-3.5\"/>","orologio":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7v5l3 2\"/>","avviso":"<path d=\"M12 3 2 20h20Z\"/><path d=\"M12 9v5M12 17v.01\"/>","fatto":"<path d=\"m5 12.5 4.5 4.5L19 7.5\"/>","chiudi":"<path d=\"M6 6l12 12M18 6 6 18\"/>","piu":"<path d=\"M12 5v14M5 12h14\"/>","casa":"<path d=\"M3 11 12 3l9 8\"/><path d=\"M5 10v10h5v-6h4v6h5V10\"/>","trasferta":"<path d=\"M3 16V9l3-4h9l3 4h3v7\"/><circle cx=\"7\" cy=\"17\" r=\"2\"/><circle cx=\"17\" cy=\"17\" r=\"2\"/><path d=\"M9 17h6M3 11h18\"/>","report":"<path d=\"M6 3h9l4 4v14H6Z\"/><path d=\"M14 3v5h5M9 12h7M9 15.5h7M9 19h4\"/>","staff":"<circle cx=\"12\" cy=\"7\" r=\"3.5\"/><path d=\"M5 21v-2a7 7 0 0 1 14 0v2\"/><path d=\"m10.5 13 1.5 3 1.5-3\"/>","inf":"<path d=\"M12 4v16M4 12h16\"/>","sq":"<path d=\"M6 6l12 12M18 6 6 18\"/>","ass":"<path d=\"M5 12h14\"/>","lucchetto":"<rect x=\"5\" y=\"11\" width=\"14\" height=\"10\" rx=\"2\"/><path d=\"M8 11V7a4 4 0 0 1 8 0v4\"/>","aggiorna":"<path d=\"M20 12a8 8 0 1 1-2.3-5.6\"/><path d=\"M20 4v5h-5\"/>","cerca":"<circle cx=\"11\" cy=\"11\" r=\"6.5\"/><path d=\"m16 16 4.5 4.5\"/>","immagine":"<rect x=\"3.5\" y=\"4.5\" width=\"17\" height=\"15\" rx=\"2\"/><circle cx=\"9\" cy=\"10\" r=\"1.8\"/><path d=\"m20.5 16-5-5-9 8.5\"/>","condividi":"<circle cx=\"18\" cy=\"5.5\" r=\"2.5\"/><circle cx=\"6\" cy=\"12\" r=\"2.5\"/><circle cx=\"18\" cy=\"18.5\" r=\"2.5\"/><path d=\"m8.2 10.8 7.6-4.1M8.2 13.2l7.6 4.1\"/>","scarica":"<path d=\"M12 4v11M7.5 10.5 12 15l4.5-4.5M5 20h14\"/>","canc":"<path d=\"M9 5h11v14H9l-6-7Z\"/><path d=\"m12 9 5 6M17 9l-5 6\"/>","presenze":"<rect x=\"5\" y=\"4\" width=\"14\" height=\"17\" rx=\"2\"/><path d=\"M9 4V2.8h6V4M8.5 12.5l2.3 2.3 4.7-4.8\"/>","elimina":"<path d=\"M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13\"/>","maglia":"<path d=\"M8 3 3 6l2 5 3-1v11h8V10l3 1 2-5-5-3a4 4 0 0 1-8 0Z\"/>","bersaglio":"<circle cx=\"12\" cy=\"12\" r=\"8.5\"/><circle cx=\"12\" cy=\"12\" r=\"4.5\"/><circle cx=\"12\" cy=\"12\" r=\"1\"/>","fischietto":"<path d=\"M3 11a5 5 0 0 0 9.5 2.2L21 11V7H8a5 5 0 0 0-5 4Z\"/><circle cx=\"8\" cy=\"12\" r=\"1.5\"/><path d=\"M14 7V4\"/>","cambio":"<path d=\"M7 4v13M3.5 13.5 7 17l3.5-3.5M17 20V7M13.5 10.5 17 7l3.5 3.5\"/>","gialla":"<rect x=\"7\" y=\"3.5\" width=\"10\" height=\"17\" rx=\"1.5\" fill=\"#F2C230\" stroke=\"#B8901A\"/>","rossa":"<rect x=\"7\" y=\"3.5\" width=\"10\" height=\"17\" rx=\"1.5\" fill=\"#D23C3C\" stroke=\"#9E2424\"/>","grafico":"<path d=\"M4 20V10M10 20V4M16 20v-7M22 20H2\"/>","prec":"<path d=\"M15 6l-6 6 6 6\"/>","succ":"<path d=\"M9 6l6 6-6 6\"/>","alfa":"<path d=\"M4 17 7.5 7l3.5 10M5.2 13.5h4.6M14 7h6l-6 10h6\"/>","distinta":"<rect x=\"5\" y=\"4\" width=\"14\" height=\"17\" rx=\"2\"/><path d=\"M9 4V2.8h6V4M8.5 9.5h7M8.5 13h7M8.5 16.5h4.5\"/>","persone":"<circle cx=\"9\" cy=\"8\" r=\"3.3\"/><path d=\"M3 20v-1.5a6 6 0 0 1 12 0V20\"/><path d=\"M16 4.6a3.3 3.3 0 0 1 0 6.6M21 20v-1.5a6 6 0 0 0-3.5-5.5\"/>"};
Object.assign(ICO, {
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  ingranaggio: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>',
  impronta: '<path d="M12 11v4.5a6 6 0 0 1-1.2 3.6"/><path d="M8.6 7.6A4 4 0 0 1 16 10v2.5"/><path d="M8 11.5v2a10 10 0 0 1-1.3 5"/><path d="M5.3 8.6A7 7 0 0 1 18.8 9.6M19 13v1a14 14 0 0 1-.8 4.5M5 12v1.5"/><path d="M15.6 15.6a9 9 0 0 1-1.1 4.4"/>',
  matita: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  annulla: '<path d="M4 12a8 8 0 1 0 2.3-5.6"/><path d="M4 4v5h5"/>',
  posizione: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
});
const ico = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICO[n] || ""}</svg>`;
const GIORNI = ["Domenica", "Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato"];
const GG = ["Dom", "Lun", "Mar", "Mer", "Gio", "Ven", "Sab"];
const MESI = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"];
const COMP = { CAMP: ["palla", "Campionato"], COPPA: ["coppa", "Coppa"], AMI: ["amichevole", "Amichevole"] };
const REP = { POR: "Portieri", DIF: "Difensori", CEN: "Centrocampisti", TRQ: "Trequartisti", ATT: "Attaccanti", "-": "Senza ruolo" };
const REP_ORD = ["POR", "DIF", "CEN", "TRQ", "ATT", "-"];
const REP_LET = { POR: "P", DIF: "D", CEN: "C", TRQ: "T", ATT: "A" };
const STATO = { Infortunato: ["inf", "inf"], Squalificato: ["sq", "sq"], Assente: ["ass", "ass"] };

const pad = (n) => String(n).padStart(2, "0");
const isoOggi = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const dataDa = (iso) => { const [y, m, d] = String(iso).split("-").map(Number); return new Date(y, m - 1, d); };
const dataIt = (iso) => iso ? String(iso).slice(0, 10).split("-").reverse().join("/") : "";
const giornoData = (iso) => `${GIORNI[dataDa(iso).getDay()]} ${dataIt(iso)}`;
const giorniA = (iso) => Math.round((dataDa(iso) - dataDa(isoOggi())) / 86400000);
/** giorni al prossimo compleanno (0 = oggi), come nell'app del PC */
function giorniCompleanno(nascita) {
  if (!nascita || !/^\d{4}-\d\d-\d\d/.test(nascita)) return null;
  const oggi = dataDa(isoOggi()), [, m, d] = nascita.split("-").map(Number);
  let p = new Date(oggi.getFullYear(), m - 1, d);
  if (m === 2 && d === 29 && p.getMonth() !== 1) p = new Date(oggi.getFullYear(), 1, 28);
  if (p < oggi) p = new Date(oggi.getFullYear() + 1, m - 1, d);
  return Math.round((p - oggi) / 86400000);
}
const etaA = (nascita, iso) => {
  const n = dataDa(nascita), a = dataDa(iso);
  return a.getFullYear() - n.getFullYear() - ((a.getMonth() < n.getMonth() || (a.getMonth() === n.getMonth() && a.getDate() < n.getDate())) ? 1 : 0);
};
const enc = new TextEncoder(), dec = new TextDecoder();

let toastT;
function toast(msg, err = false) {
  clearTimeout(toastT);
  $("toast").innerHTML = `<div class="${err ? "err" : ""}">${esc(msg)}</div>`;
  toastT = setTimeout(() => ($("toast").innerHTML = ""), err ? 6000 : 3500);
}

/* ---------- stato (solo in memoria) ---------- */
let S = null;
function azzera() {
  if (S?.chiave) try { sodium.memzero(S.chiave); } catch (e) { /* già azzerata */ }
  S = { disp: S?.disp || null, token: null, scade: 0, lite: null, bin: null, sale: null, chiave: null, D: null, pend: {}, ref: {}, partita: null, modello: "", errori: 0, attesa: 0, vista: null };
}
azzera();
// l'app si apre anche senza linea (serve per riprendere una partita al campo)
if ("serviceWorker" in navigator) window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));

/* ---------- accesso Google ---------- */
let tokenClient = null;
class ErroreAccesso extends Error {}

function attendiGoogle() {
  return new Promise((ok, ko) => {
    let n = 0;
    const t = setInterval(() => {
      if (window.google?.accounts?.oauth2) { clearInterval(t); ok(); }
      else if (++n > 100) { clearInterval(t); ko(new Error("Non riesco a contattare Google: controlla la connessione a internet.")); }
    }, 100);
  });
}

async function chiediToken() {
  await attendiGoogle();
  return new Promise((ok, ko) => {
    tokenClient = google.accounts.oauth2.initTokenClient({
      client_id: CLIENT_ID, scope: SCOPE, prompt: "",
      callback: (r) => {
        if (r.error) return ko(new Error(r.error === "access_denied" ? "Accesso a Google Drive non consentito." : "Accesso Google non riuscito (" + r.error + ")."));
        if (!google.accounts.oauth2.hasGrantedAllScopes(r, SCOPE)) return ko(new Error("Serve il permesso di vedere i file di Google Drive: riprova e lascia la casella spuntata."));
        S.token = r.access_token;
        S.scade = Date.now() + (Number(r.expires_in) || 3600) * 1000 - 60000;
        ok();
      },
      error_callback: (e) => ko(new Error(e?.type === "popup_closed" ? "Accesso annullato." : e?.type === "popup_failed_to_open" ? "Il browser ha bloccato la finestra di Google: consenti i popup e riprova." : "Accesso Google non riuscito.")),
    });
    tokenClient.requestAccessToken();
  });
}

async function gd(url, opt = {}) {
  if (!S.token || Date.now() > S.scade) throw new ErroreAccesso("Accesso a Google scaduto.");
  let r;
  try { r = await fetch(url, { ...opt, headers: { ...(opt.headers || {}), Authorization: "Bearer " + S.token } }); }
  catch (e) { throw new Error("Connessione a Google Drive non riuscita: controlla internet."); }
  if (r.status === 401) { S.token = null; throw new ErroreAccesso("Accesso a Google scaduto."); }
  if (!r.ok) {
    let m = ""; try { m = (await r.json()).error?.message || ""; } catch (e) { /* risposta non JSON */ }
    const e = new Error(`Google Drive ha risposto con un errore (${r.status})${m ? ": " + m : ""}`);
    e.stato = r.status;
    throw e;
  }
  return r;
}
const q = (s) => encodeURIComponent(s);
const elenca = async (query, campi = "files(id,name,parents,modifiedTime,size)") =>
  (await (await gd(`${DRIVE}/files?q=${q(query)}&fields=${q(campi)}&orderBy=modifiedTime desc&pageSize=50&spaces=drive`)).json()).files || [];
const scarica = async (id) => new Uint8Array(await (await gd(`${DRIVE}/files/${id}?alt=media`)).arrayBuffer());

/** Il file inviato prima è ancora lì? (null se il PC l'ha già preso: cancellato o nel cestino) */
async function ancoraSuDrive(id) {
  try { const f = await (await gd(`${DRIVE}/files/${id}?fields=id,trashed`)).json(); return f.trashed ? null : f; }
  catch (e) { if (e.stato === 404) return null; throw e; }
}
/** Toglie da Drive un file inviato dal telefono. false = il PC l'aveva già preso. */
async function eliminaDaDrive(id) {
  if (!(await ancoraSuDrive(id))) return false;
  try { await gd(`${DRIVE}/files/${id}`, { method: "DELETE" }); } catch (e) { if (e.stato !== 404) throw e; return false; }
  return true;
}

async function carica(nome, cartella, bytes, idEsistente) {
  // se il PC ha già preso il file di prima, se ne crea uno nuovo (altrimenti la correzione finirebbe nel cestino)
  if (idEsistente && !(await ancoraSuDrive(idEsistente))) idEsistente = null;
  if (idEsistente) {
    return (await gd(`${UPLOAD}/files/${idEsistente}?uploadType=media&fields=id,name`, { method: "PATCH", headers: { "Content-Type": "application/octet-stream" }, body: bytes })).json();
  }
  const b = "efm" + Array.from(sodium.randombytes_buf(12), (x) => x.toString(16).padStart(2, "0")).join("");
  const meta = { name: nome, parents: [cartella], mimeType: "application/octet-stream" };
  const corpo = new Blob([`--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${b}\r\nContent-Type: application/octet-stream\r\n\r\n`, bytes, `\r\n--${b}--`]);
  return (await gd(`${UPLOAD}/files?uploadType=multipart&fields=id,name`, { method: "POST", headers: { "Content-Type": "multipart/related; boundary=" + b }, body: corpo })).json();
}

/* ---------- cifratura (come il PC: Argon2id + XSalsa20-Poly1305) ---------- */
function apriFile(bin, chiave) {
  if (dec.decode(bin.slice(0, 8)) !== MAGIC) return null;
  const sb = sodium.crypto_pwhash_SALTBYTES, nb = sodium.crypto_secretbox_NONCEBYTES;
  try { return dec.decode(sodium.crypto_secretbox_open_easy(bin.slice(8 + sb + nb), bin.slice(8 + sb, 8 + sb + nb), chiave)); }
  catch (e) { return null; }
}
function chiudiFile(testo) {
  const nonce = sodium.randombytes_buf(sodium.crypto_secretbox_NONCEBYTES);
  const box = sodium.crypto_secretbox_easy(enc.encode(testo), nonce, S.chiave);
  const out = new Uint8Array(8 + S.sale.length + nonce.length + box.length);
  out.set(enc.encode(MAGIC), 0); out.set(S.sale, 8); out.set(nonce, 8 + S.sale.length); out.set(box, 8 + S.sale.length + nonce.length);
  return out;
}
const stessoSale = (bin) => S.sale && bin.length > 24 && sodium.memcmp(bin.slice(8, 8 + S.sale.length), S.sale);

async function modelloTelefono() {
  try {
    if (navigator.userAgentData?.getHighEntropyValues) {
      const v = await navigator.userAgentData.getHighEntropyValues(["model", "platform"]);
      if (v.model) return v.model;
    }
  } catch (e) { /* non disponibile */ }
  const m = navigator.userAgent.match(/Android [^;)]+; ([^;)]+)/);
  return m && m[1] !== "K" ? m[1].trim() : /iPhone/.test(navigator.userAgent) ? "iPhone" : "telefono";
}

/* ============================================================
   SCHERMATE
   ============================================================ */
const app = () => $("app");
const icona = `<img class="icona" src="icone/icona-192.png" alt="">`;

function schermataAccesso(errore = "") {
  S.vista = "accesso";
  app().innerHTML = `<section class="accesso">
    ${icona}
    <h1>EFM <em>Lite</em></h1>
    <p>Gare e convocazioni di Easy Football Manager. Ogni volta: accesso Google e PIN dell'app del PC (o l'impronta, se attivata). Sul telefono non restano dati, tranne la partita in corso (cifrata) fino a fine gara.</p>
    ${errore ? `<div class="err" role="alert">${esc(errore)}</div>` : ""}
    ${partita.leggi()?.bin ? `<div class="card riprendi"><b>${ico("orologio")} Partita in corso</b><span>Il referto è al sicuro sul telefono: riprendilo anche senza linea, con il PIN o l'impronta.</span>
      <button class="btn verde lg" id="bRiprendi">${ico("fischietto")} Riprendi la partita</button></div>` : ""}
    <button class="btn pri lg" id="bAccedi">${ico("sblocca")} Accedi con Google</button>
    <span class="ver">EFM Lite ${VERSIONE}</span>
  </section>`;
  $("bAccedi").onclick = accedi;
  if ($("bRiprendi")) $("bRiprendi").onclick = riprendiSenzaLinea;
}

/** Riapertura durante una partita senza Google (anche senza linea): dati dalla copia cifrata sul telefono. */
async function riprendiSenzaLinea() {
  try {
    if (!window.sodium) throw new Error("Componente di cifratura non caricato: ricarica la pagina.");
    await sodium.ready;
    const d = partita.leggi();
    if (!d?.bin) throw new Error("Nessuna partita da riprendere.");
    S.bin = daB64(d.bin);
    if (dec.decode(S.bin.slice(0, 8)) !== MAGIC) throw new Error("La copia sul telefono non è leggibile.");
    S.sale = S.bin.slice(8, 8 + sodium.crypto_pwhash_SALTBYTES);
    S.lite = d.file || null;
    S.offline = true;
    S.modello = await modelloTelefono();
    schermataPin();
  } catch (e) { schermataAccesso(e.message); }
}

function attesa(testo) {
  app().innerHTML = `<section class="accesso">${icona}<h1>EFM <em>Lite</em></h1><div class="attesa"><span class="giro"></span>${esc(testo)}</div></section>`;
}

async function accedi() {
  try {
    if (!window.sodium) throw new Error("Componente di cifratura non caricato: ricarica la pagina.");
    await sodium.ready;
    await chiediToken();
    attesa("Cerco i dati su Google Drive…");
    const f = await elenca(`name = '${LITE_FILE}' and trashed = false`);
    if (!f.length) throw new Error(`Su Google Drive non trovo ${LITE_FILE}. Sul PC: Impostazioni > Google Drive > Telefono, attiva "Dati per il telefono" e aspetta che Drive sincronizzi.`);
    S.lite = f[0];
    if (!S.lite.parents?.length) throw new Error("Non riesco a capire in quale cartella di Drive si trova " + LITE_FILE + ".");
    attesa("Scarico i dati…");
    S.bin = await scarica(S.lite.id);
    if (dec.decode(S.bin.slice(0, 8)) !== MAGIC) throw new Error(LITE_FILE + " non è un file di EFM Lite (o è incompleto).");
    S.sale = S.bin.slice(8, 8 + sodium.crypto_pwhash_SALTBYTES);
    S.modello = await modelloTelefono();
    schermataPin();
  } catch (e) {
    schermataAccesso(e.message);
  }
}

function schermataPin(err = "") {
  S.vista = "pin";
  let pin = "";
  app().innerHTML = `<section class="accesso">
    ${icona}
    <h1>PIN</h1>
    <p>Inserisci il PIN dell'app del PC</p>
    <div class="pallini" id="pall" aria-label="cifre inserite"></div>
    <div class="err" id="pinErr" role="alert" ${err ? "" : "hidden"}>${esc(err)}</div>
    <div class="tastiera" id="tast">
      ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button data-n="${n}">${n}</button>`).join("")}
      <button class="az" data-a="canc" aria-label="Cancella">${ico("canc")}</button><button data-n="0">0</button>
      <button class="ok" data-a="ok" aria-label="Conferma">${ico("fatto")}</button>
    </div>
    ${impronta.attiva() ? `<button class="btn verde lg impentra" id="bImpronta">${ico("impronta")} Entra con l'impronta</button>` : ""}
    <span class="ver">${esc(S.modello)} · EFM Lite ${VERSIONE}</span>
  </section>`;
  const disegna = () => {
    $("pall").innerHTML = Array.from({ length: Math.max(4, pin.length) }, (_, i) => `<i class="${i < pin.length ? "on" : ""}"></i>`).join("");
    $("tast").querySelector("[data-a=ok]").disabled = pin.length < 4;
  };
  // conPin: il PIN viene dall'impronta (non si conta tra i tentativi sbagliati)
  const conferma = async (conPin = null) => {
    if (conPin) pin = conPin;
    if (pin.length < 4) return;
    const attendi = Math.ceil((S.attesa - Date.now()) / 1000);
    if (attendi > 0) { mostraErr(`Troppi tentativi: riprova tra ${attendi} secondi.`); return; }
    $("tast").querySelectorAll("button").forEach((b) => (b.disabled = true));
    $("pinErr").hidden = false; $("pinErr").className = "attesa"; $("pinErr").innerHTML = `<span class="giro"></span>Apro i dati…`;
    await new Promise((r) => setTimeout(r, 30));   // lascia disegnare la rotellina: il calcolo della chiave dura un attimo
    const k = sodium.crypto_pwhash(sodium.crypto_secretbox_KEYBYTES, pin, S.sale, sodium.crypto_pwhash_OPSLIMIT_INTERACTIVE,
      sodium.crypto_pwhash_MEMLIMIT_INTERACTIVE, sodium.crypto_pwhash_ALG_ARGON2ID13);
    const pinUsato = pin;
    pin = "";
    const testo = apriFile(S.bin, k);
    if (testo === null) {
      sodium.memzero(k);
      if (conPin) {   // il PIN è cambiato sul PC: l'impronta non serve più, si riattiva dopo
        impronta.disattiva(true);
        $("tast").querySelectorAll("button").forEach((b) => (b.disabled = false));
        $("bImpronta")?.remove();
        mostraErr("Il PIN è cambiato sul PC: inserisci il nuovo PIN. Poi potrai riattivare l'impronta.");
        disegna();
        return;
      }
      S.errori++;
      if (S.errori >= 5) S.attesa = Date.now() + Math.min(900, 30 * 2 ** (S.errori - 5)) * 1000;
      $("tast").querySelectorAll("button").forEach((b) => (b.disabled = false));
      mostraErr("PIN errato.");
      disegna();
      $("pall").classList.remove("scuoti"); void $("pall").offsetWidth; $("pall").classList.add("scuoti");
      return;
    }
    S.chiave = k; S.errori = 0; S.salePin = S.sale; S.binFile = S.bin; S.bin = null;
    try {
      S.D = JSON.parse(testo);
    } catch (e) { schermataAccesso("I dati scaricati non sono leggibili."); return; }
    S.disp = idDispositivo();
    if ((S.D.bloccati || []).includes(S.disp)) {
      azzera();
      impronta.disattiva(true);
      partita.cancella();
      app().innerHTML = `<section class="accesso">${icona}<h1>EFM <em>Lite</em></h1>
        <div class="err" role="alert">Questo telefono è stato <b>bloccato</b> dall'app del PC: i dati non si possono aprire qui.</div>
        <p>Se è un errore, sbloccalo dal PC in Impostazioni › Telefono.</p></section>`;
      return;
    }
    if (!S.offline) { await caricaInAttesa(); segnaAccesso(); } else S.pend = {};
    // partita in corso salvata sul telefono: si torna lì, con il cronometro che scorre
    const gid = partita.ripristina();
    const G = gid != null ? gare().find((x) => x.id === gid) : null;
    if (G) {
      apriReferto(G, () => apriGara(gare().find((x) => x.id === gid) || G, "hub"));
      toast(S.offline ? "Partita ripresa dal telefono: si salva su Drive quando torna la linea." : "Partita ripresa: niente è andato perso.");
      if (invioRef && !S.offline) inviaReferto(invioRef, true);
      return;
    }
    vaiHome();
    if (invioRef && !S.offline) inviaReferto(invioRef, true);
    // primo accesso: si propone l'impronta (una volta sola), se il telefono ha il lettore
    if (!conPin && !impronta.attiva() && !impronta.chiesta() && await impronta.possibile()) foglioImpronta({ pin: pinUsato, primo: true, fatto: () => { if (S.vista === "home") vaiHome(); } });
  };
  const conImpronta = async () => {
    const b = $("bImpronta"); if (!b || b.disabled) return;
    b.disabled = true;
    try { const p = await impronta.pin(); if (p) await conferma(p); }
    catch (e) { const m = erroreImpronta(e); if (m) { if (/riattivala/.test(m)) { impronta.disattiva(true); $("bImpronta")?.remove(); } mostraErr(m); } }
    finally { if ($("bImpronta")) $("bImpronta").disabled = false; }
  };
  if ($("bImpronta")) { $("bImpronta").onclick = conImpronta; setTimeout(conImpronta, 300); }   // si propone subito il dito
  const mostraErr = (m) => { const e = $("pinErr"); e.className = "err"; e.textContent = m; e.hidden = false; };
  $("tast").onclick = (e) => {
    const b = e.target.closest("button");
    if (!b || b.disabled) return;
    if (b.dataset.n && pin.length < 8) pin += b.dataset.n;
    else if (b.dataset.a === "canc") pin = pin.slice(0, -1);
    else if (b.dataset.a === "ok") return conferma();
    disegna();
  };
  document.onkeydown = (e) => {
    if (S.vista !== "pin") return;
    if (/^\d$/.test(e.key) && pin.length < 8) { pin += e.key; disegna(); }
    else if (e.key === "Backspace") { pin = pin.slice(0, -1); disegna(); }
    else if (e.key === "Enter") conferma();
  };
  disegna();
}

/**
 * Codice del telefono, scelto a caso la prima volta: serve solo al PC per riconoscere i telefoni
 * (Impostazioni › Telefono) e, se serve, bloccarli. È l'unica cosa che resta sul telefono e non contiene dati.
 */
function idDispositivo() {
  const nuovo = () => Array.from(sodium.randombytes_buf(16), (x) => x.toString(16).padStart(2, "0")).join("");
  try {
    let id = localStorage.getItem("efm_dispositivo");
    if (!/^[a-f0-9]{32}$/.test(id || "")) { id = nuovo(); localStorage.setItem("efm_dispositivo", id); }
    return id;
  } catch (e) { return S.disp || nuovo(); }
}
/* ============================================================
   Partita in corso al sicuro sul telefono
   Dal momento in cui si tocca il referto fino a quando è chiuso e arrivato su Drive,
   ogni modifica (evento, tempi del cronometro, gol subiti, recupero) viene scritta SUBITO
   in "efm_partita", cifrata con la chiave del PIN. Insieme c'è il file dei dati come
   scaricato da Drive (già cifrato con il PIN), così l'app si riapre anche senza linea.
   Se l'app si chiude, alla riapertura si torna alla partita con il cronometro che scorre.
   A referto chiuso e arrivato su Drive la copia viene cancellata.
   ============================================================ */
const PARTITA_KEY = "efm_partita";
const partita = {
  leggi() { try { const d = JSON.parse(localStorage.getItem(PARTITA_KEY) || "null"); return d?.v === 1 ? d : null; } catch (e) { return null; } },
  scrivi(d) {
    try { localStorage.setItem(PARTITA_KEY, JSON.stringify(d)); return true; }
    catch (e) {   // spazio pieno: almeno il referto, senza la copia dei dati per riaprire senza linea
      if (d.bin) { try { delete d.bin; localStorage.setItem(PARTITA_KEY, JSON.stringify(d)); return true; } catch (e2) { /* niente */ } }
      return false;
    }
  },
  /** Scrive subito il referto R (sincrono: se l'app si chiude un attimo dopo, è già salvato). */
  salva(R) {
    if (!S.chiave || !S.salePin) return;
    const sale = b64(S.salePin);
    let d = this.leggi();
    if (!d || d.sale !== sale) d = { v: 1, sale, refs: {} };
    if (S.binFile) {   // il file dei dati si converte una volta sola per sessione
      if (this.binDi !== S.binFile) { this.binDi = S.binFile; this.binB64 = b64(S.binFile); }
      d.bin = this.binB64;
    }
    if (S.lite) d.file = { id: S.lite.id, parents: S.lite.parents, name: S.lite.name };
    const nonce = sodium.randombytes_buf(sodium.crypto_secretbox_NONCEBYTES);
    const dentro = JSON.stringify({ R, pend: S.pend[fileR(R.gara_id)]?.id || null });
    d.refs[R.gara_id] = { nonce: b64(nonce), box: b64(sodium.crypto_secretbox_easy(enc.encode(dentro), nonce, S.chiave)), t: Date.now() };
    if (!this.scrivi(d) && !this.avvisato) { this.avvisato = true; toast("Spazio del telefono pieno: la partita non si può tenere al sicuro sul telefono. Salva su Drive.", true); }
  },
  /** Referto chiuso e arrivato su Drive: la sua copia non serve più. */
  togli(gid) {
    const d = this.leggi(); if (!d || !d.refs[gid]) return;
    delete d.refs[gid];
    if (!Object.keys(d.refs).length) localStorage.removeItem(PARTITA_KEY); else this.scrivi(d);
  },
  cancella() { try { localStorage.removeItem(PARTITA_KEY); } catch (e) { /* niente */ } },
  /** Dopo il PIN: rimette in memoria i referti salvati sul telefono. Restituisce la gara in corso (o null). */
  ripristina() {
    const d = this.leggi(); if (!d) return null;
    if (d.sale !== b64(S.salePin)) {   // fatto con un altro PIN: non si può più aprire
      this.cancella(); toast("La copia della partita sul telefono era del PIN di prima: non si può aprire.", true); return null;
    }
    let inCorso = null, tIn = 0;
    for (const [gid, x] of Object.entries(d.refs)) {
      let v;
      try { v = JSON.parse(dec.decode(sodium.crypto_secretbox_open_easy(daB64(x.box), daB64(x.nonce), S.chiave))); } catch (e) { continue; }
      const R = v.R;
      if (R.inviato) R.inviato = new Date(R.inviato);
      S.ref[gid] = R;
      const nome = fileR(+gid);
      if (v.pend && !S.pend[nome]) S.pend[nome] = { id: v.pend, p: JSON.parse(JSON.stringify(R)) };
      R.daInviare = true; invioRef = R;          // si rimanda su Drive appena possibile
      if (!R.chiuso && x.t > tIn) { inCorso = +gid; tIn = x.t; }
    }
    return inCorso;
  },
};

/* ============================================================
   Accesso con l'impronta (WebAuthn + estensione PRF)
   - l'impronta non esce mai dal telefono: il telefono la controlla e, solo se è giusta,
     libera un segreto che esiste solo nel suo chip (PRF), diverso per ogni sito
   - con quel segreto si cifra il PIN: sul telefono resta solo il PIN cifrato ("efm_impronta"),
     che senza il dito del proprietario su questo telefono non si apre
   - il PIN resta sempre valido; se cambia sul PC, l'impronta va riattivata
   ============================================================ */
const IMP_KEY = "efm_impronta", IMP_CHIESTA = "efm_impronta_chiesta";
const b64 = (u8) => sodium.to_base64(u8, sodium.base64_variants.URLSAFE_NO_PADDING);
const daB64 = (t) => sodium.from_base64(t, sodium.base64_variants.URLSAFE_NO_PADDING);
const impronta = {
  dati() { try { const d = JSON.parse(localStorage.getItem(IMP_KEY) || "null"); return d?.v === 1 ? d : null; } catch (e) { return null; } },
  attiva() { return !!this.dati(); },
  chiesta() { try { return !!localStorage.getItem(IMP_CHIESTA); } catch (e) { return true; } },
  segnaChiesta() { try { localStorage.setItem(IMP_CHIESTA, "1"); } catch (e) { /* niente */ } },
  /** Il telefono ha un lettore (impronta, volto o blocco schermo) utilizzabile dal browser? */
  async possibile() {
    try { return !!(window.PublicKeyCredential && navigator.credentials && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()); }
    catch (e) { return false; }
  },
  chiaveDa(segreto) { return sodium.crypto_generichash(sodium.crypto_secretbox_KEYBYTES, new Uint8Array(segreto), enc.encode("EFM Lite impronta v1")); },
  /** Chiede l'impronta e restituisce il segreto PRF (null se annullato). */
  async segreto(id, sale) {
    const r = await navigator.credentials.get({ publicKey: {
      challenge: sodium.randombytes_buf(32), allowCredentials: [{ type: "public-key", id: daB64(id), transports: ["internal", "hybrid"] }],
      userVerification: "required", timeout: 60000, extensions: { prf: { eval: { first: sale } } } } });
    const x = r?.getClientExtensionResults?.().prf?.results?.first;
    if (!x) throw new Error("Il telefono non ha restituito la chiave dell'impronta.");
    return x;
  },
  /** Registra l'impronta e salva il PIN cifrato con il suo segreto. */
  async registra(pin) {
    const sale = sodium.randombytes_buf(32);
    const c = await navigator.credentials.create({ publicKey: {
      rp: { name: "EFM Lite" }, user: { id: sodium.randombytes_buf(16), name: "EFM Lite", displayName: "EFM Lite · " + (S.D?.stagione?.squadra || "") },
      challenge: sodium.randombytes_buf(32), pubKeyCredParams: [{ type: "public-key", alg: -7 }, { type: "public-key", alg: -257 }],
      authenticatorSelection: { authenticatorAttachment: "platform", residentKey: "preferred", userVerification: "required" },
      timeout: 60000, attestation: "none", extensions: { prf: { eval: { first: sale } } } } });
    const ext = c.getClientExtensionResults?.().prf;
    if (!ext || ext.enabled === false) throw new Error("Questo telefono (o browser) non permette di usare l'impronta per aprire i dati. Si continua con il PIN.");
    const id = b64(new Uint8Array(c.rawId));
    const segreto = ext.results?.first || await this.segreto(id, sale);  // alcuni telefoni lo danno solo al secondo tocco
    const k = this.chiaveDa(segreto), nonce = sodium.randombytes_buf(sodium.crypto_secretbox_NONCEBYTES);
    const box = sodium.crypto_secretbox_easy(enc.encode(pin), nonce, k);
    sodium.memzero(k);
    localStorage.setItem(IMP_KEY, JSON.stringify({ v: 1, id, sale: b64(sale), nonce: b64(nonce), box: b64(box) }));
    this.segnaChiesta();
  },
  /** Impronta → PIN (null se annullata). */
  async pin() {
    const d = this.dati(); if (!d) return null;
    const k = this.chiaveDa(await this.segreto(d.id, daB64(d.sale)));
    try { return dec.decode(sodium.crypto_secretbox_open_easy(daB64(d.box), daB64(d.nonce), k)); }
    catch (e) { throw new Error("L'impronta non apre più il PIN salvato: riattivala."); }
    finally { sodium.memzero(k); }
  },
  /** Toglie tutto dal telefono; se il browser lo permette, segnala anche di togliere la passkey. */
  disattiva(richiediDiNuovo = false) {
    const d = this.dati();
    try { localStorage.removeItem(IMP_KEY); if (richiediDiNuovo) localStorage.removeItem(IMP_CHIESTA); } catch (e) { /* niente */ }
    try { if (d && PublicKeyCredential.signalUnknownCredential) PublicKeyCredential.signalUnknownCredential({ rpId: location.hostname, credentialId: d.id }).catch(() => {}); } catch (e) { /* non indispensabile */ }
  },
};
const erroreImpronta = (e) => e?.name === "NotAllowedError" || e?.name === "AbortError" ? null : e?.message || String(e);

/** Finestra: chiede il permesso (primo accesso) o il PIN (attivazione dall'app) e registra l'impronta. */
function foglioImpronta({ pin = null, primo = false, fatto = () => {} } = {}) {
  document.getElementById("impFoglio")?.remove();
  const f = document.createElement("div");
  f.id = "impFoglio"; f.className = "impfoglio";
  f.innerHTML = `<div class="impbox" role="dialog" aria-modal="true" aria-labelledby="impTit">
    <span class="impico">${ico("impronta")}</span>
    <h2 id="impTit">${primo ? "Entrare con l'impronta?" : "Attiva l'impronta"}</h2>
    <p>Le prossime volte, dopo l'accesso Google, basterà l'impronta (o il riconoscimento del volto) al posto del PIN.</p>
    <p class="nota">L'impronta resta nel telefono: EFM Lite non la vede. Sul telefono resta solo il PIN cifrato, che si apre unicamente con il tuo dito. Il PIN continua a funzionare; si disattiva quando vuoi dalle Impostazioni (l'ingranaggio in alto).</p>
    ${pin ? "" : `<label class="campo"><span>PIN dell'app del PC</span><input id="impPin" type="password" inputmode="numeric" autocomplete="off" maxlength="8"></label>`}
    <div class="err" id="impErr" hidden></div>
    <div class="impbtn"><button class="btn" id="impNo">${primo ? "Non ora" : "Annulla"}</button><button class="btn pri" id="impSi">${ico("impronta")} Attiva</button></div>
  </div>`;
  document.body.appendChild(f);
  const chiudi = () => { f.remove(); fatto(); };
  $("impNo").onclick = () => { if (primo) impronta.segnaChiesta(); chiudi(); };
  $("impSi").onclick = async () => {
    const err = (m) => { $("impErr").textContent = m; $("impErr").hidden = false; };
    let p = pin;
    if (!p) {
      p = $("impPin").value.trim();
      // si controlla il PIN con la chiave dei dati già aperti
      const k = /^\d{4,8}$/.test(p) && S.salePin ? sodium.crypto_pwhash(sodium.crypto_secretbox_KEYBYTES, p, S.salePin, sodium.crypto_pwhash_OPSLIMIT_INTERACTIVE, sodium.crypto_pwhash_MEMLIMIT_INTERACTIVE, sodium.crypto_pwhash_ALG_ARGON2ID13) : null;
      const giusto = k && sodium.memcmp(k, S.chiave); if (k) sodium.memzero(k);
      if (!giusto) return err("PIN errato.");
    }
    $("impSi").disabled = true;
    try { await impronta.registra(p); p = ""; f.remove(); toast("Impronta attivata: la prossima volta basta il dito."); fatto(); }
    catch (e) { $("impSi").disabled = false; const m = erroreImpronta(e); if (m) err(m); }
  };
  if (!pin) setTimeout(() => $("impPin")?.focus(), 50);
}

/** Avvisa il PC dell'apertura (piccolo file cifrato, il PC lo legge e lo toglie). */
async function segnaAccesso() {
  const nome = TEL_PREF + "d" + S.disp + ".efm";
  // chiede al telefono di non cancellare mai da solo lo spazio di EFM Lite (pulizie e "Ottimizza"):
  // così il codice del telefono resta lo stesso e il PC non lo vede come un telefono nuovo
  let protetto = null;
  try { if (navigator.storage?.persist) protetto = (await navigator.storage.persisted()) || (await navigator.storage.persist()); } catch (e) { /* non indispensabile */ }
  const p = { v: 1, tipo: "accesso", telefono: S.modello, dispositivo: S.disp, creato: new Date().toISOString(), versione: VERSIONE, protetto, impronta: impronta.attiva() };
  try { const r = await carica(nome, S.lite.parents[0], chiudiFile(JSON.stringify(p)), S.pend[nome]?.id); S.pend[nome] = { id: r.id, p }; }
  catch (e) { /* non indispensabile */ }
}

/** Le gare salvate dal telefono e non ancora prese dal PC: si vedono come le ha lasciate il telefono. */
async function caricaInAttesa() {
  S.pend = {};
  try {
    const f = await elenca(`'${S.lite.parents[0]}' in parents and name contains '${TEL_PREF}' and trashed = false`);
    for (const x of f) {
      if (S.pend[x.name]) continue;   // il più recente vince (elenco ordinato per data)
      const bin = await scarica(x.id);
      if (!stessoSale(bin)) continue; // fatto con il PIN di prima: lo legge solo il PC
      const t = apriFile(bin, S.chiave);
      if (t) S.pend[x.name] = { id: x.id, p: JSON.parse(t) };
    }
  } catch (e) {
    if (e instanceof ErroreAccesso) throw e;
    toast("Non riesco a leggere le modifiche già inviate dal telefono: " + e.message, true);
  }
}

/* ---------- dati: gare con le modifiche in attesa sopra ---------- */
function gare() {
  const L = S.D.gare.map((g) => ({ ...g, orig: g }));
  for (const [nome, { p }] of Object.entries(S.pend)) {
    if (p.tipo !== "gara") continue;
    const g = { ...p.gara, orig: p.originale || null, uid: p.uid || null, file: nome, attesa: true };
    const i = g.id ? L.findIndex((x) => x.id === g.id) : -1;
    if (i >= 0) L[i] = g; else L.push(g);
  }
  return L.sort((a, b) => (a.data + (a.ora_inizio || "")).localeCompare(b.data + (b.ora_inizio || "")));
}
const persona = (id) => S.D.persone.find((p) => p.id === id);
const nomeFile = (g) => TEL_PREF + (g.id ? "g" + g.id : "n" + g.uid) + ".efm";

/* ---------- testata ---------- */
function testata(titolo, sotto, sinistra = "", destra = "") {
  return `<header class="testata">${sinistra || `<span class="logo">${S.D.logo ? `<img src="${esc(S.D.logo)}" alt="">` : ico("palla")}</span>`}
    <div class="tit"><h1>${esc(titolo)}</h1><small>${esc(sotto)}</small></div>${destra}</header>`;
}

/* ============================================================
   HOME: compleanni e gare
   ============================================================ */
/** Impostazioni del telefono (ingranaggio in alto): qui le opzioni, lontano dai tocchi accidentali della Home. */
function apriImpostazioni() {
  S.vista = "imp";
  const D = S.D;
  app().innerHTML = testata("Impostazioni", "EFM Lite su questo telefono", `<button class="ib" id="bInd" aria-label="Indietro">${ico("indietro")}</button>`) + `
    <section class="pag">
      <h2 class="sez">${ico("sblocca")} Accesso</h2>
      <div class="card impriga"><span class="impico">${ico("impronta")}</span><span class="chi"><b>Accesso con l'impronta</b><small id="impStato">${impronta.attiva() ? "attivo: al posto del PIN basta il dito" : "non attivo: si entra con il PIN"}</small></span>
        <label class="interr"><input type="checkbox" id="cImpronta" ${impronta.attiva() ? "checked" : ""} aria-label="Accesso con l'impronta"><span class="sw"></span></label></div>
      <p class="nota-imp">L'impronta resta nel telefono: EFM Lite non la vede. Sul telefono resta solo il PIN cifrato, che si apre unicamente con il tuo dito. Il PIN funziona sempre.</p>
      <h2 class="sez">${ico("info")} Informazioni</h2>
      <div class="card info-imp"><div><span>Versione</span><b>EFM Lite ${VERSIONE}</b></div><div><span>Telefono</span><b>${esc(S.modello)}</b></div>
        <div><span>Dati dal PC</span><b>${esc(D.pc)} · ${esc(dataIt(D.creato))} ${esc(String(D.creato || "").slice(11, 16))}</b></div></div>
    </section>`;
  $("bInd").onclick = vaiHome;
  $("cImpronta").onchange = async (e) => {
    if (!e.target.checked) {
      impronta.disattiva(); toast("Impronta disattivata: si entra con il PIN. Sul telefono non resta più il PIN cifrato.");
      return apriImpostazioni();
    }
    e.target.checked = false;
    if (!(await impronta.possibile())) return toast("Su questo telefono (o browser) l'impronta non è disponibile.", true);
    foglioImpronta({ fatto: () => { if (S.vista === "imp") apriImpostazioni(); } });
  };
}

let homeComp = "";   // filtro delle gare in programma (Tutte / Campionato / Coppa / Amichevole), solo per questa apertura
function vaiHome() {
  S.vista = "home";
  document.onkeydown = null;
  const D = S.D, oggi = isoOggi();
  const cmp = D.persone.map((p) => ({ p, g: giorniCompleanno(p.nascita) })).filter((x) => x.g !== null && x.g <= 7)
    .sort((a, b) => a.g - b.g || a.p.cognome.localeCompare(b.p.cognome));
  const rigaCmp = ({ p, g }) => {
    const anni = etaA(p.nascita, oggi) + (g === 0 ? 0 : 1);
    const quando = g === 0 ? "Oggi!" : g === 1 ? "Domani" : `${GG[(dataDa(oggi).getDay() + g) % 7]} ${dataIt(p.nascita).slice(0, 5)}`;
    return `<div class="cmp ${g === 0 ? "oggi" : ""}">
      ${g === 0 ? `<span class="torta" aria-hidden="true">🎂</span>` : p.app === "STAFF" ? `<span class="bd staff">${ico("staff")}</span>` : badgeRep(p)}
      <div class="chi"><b>${esc(p.cognome)} ${esc(p.nome)}</b><small>${g === 0 ? "compie" : "compirà"} ${anni} anni${p.app === "STAFF" ? " · staff" + (p.categoria ? " (" + esc(p.categoria) + ")" : "") : ""}</small></div>
      <span class="quando">${quando}</span></div>`;
  };
  const L = gare();
  const futureTutte = L.filter((g) => g.data >= oggi);
  const future = futureTutte.filter((g) => !homeComp || g.competizione === homeComp);
  const filtri = `<div class="chips" role="group" aria-label="Tipo di gara">${[["", "Tutte"], ...Object.entries(COMP).map(([k, [, l]]) => [k, l])].map(([k, l]) =>
    `<button class="chip ${homeComp === k ? "on" : ""}" data-hc="${k}" aria-pressed="${homeComp === k}">${l}</button>`).join("")}</div>`;
  const presInv = presenzeInAttesa();
  const card = (g) => {
    const d = dataDa(g.data), n = (g.convocati || []).length, tra = giorniA(g.data);
    return `<button class="gara" data-g="${esc(g.file || "id" + g.id)}">
      <span class="gg"><small>${GG[d.getDay()]}</small><b>${d.getDate()}</b><em>${MESI[d.getMonth()]}</em></span>
      <span class="info"><b>${logoSq(g.avversario, "sqmini")}${esc(g.avversario || "Avversario da definire")}</b>
        <span>${ico(g.casa_trasferta === "T" ? "trasferta" : "casa")}${g.casa_trasferta === "T" ? "Trasferta" : g.casa_trasferta === "C" ? "Casa" : "–"} · ${esc(COMP[g.competizione]?.[1] || "")}${g.ora_inizio ? " · ore " + esc(g.ora_inizio) : ""}</span>
        <span>${g.attesa ? `<span class="etc att">${ico("orologio")}In attesa del PC</span>` : ""}${tra === 0 ? `<span class="etc">Oggi</span>` : tra === 1 ? `<span class="etc">Domani</span>` : ""}</span></span>
      <span class="dx"><span class="bd ${n ? "" : "mute"}" style="${n ? "background:var(--accent)" : ""}">${n}</span><small>conv.</small></span>
    </button>`;
  };
  app().innerHTML = testata(D.stagione.squadra, "Stagione " + D.stagione.nome, "",
    `${D.stat ? `<button class="ib" id="bStat" aria-label="Statistiche">${ico("grafico")}</button>` : ""}<button class="ib" id="bImp" aria-label="Impostazioni">${ico("ingranaggio")}</button><button class="ib" id="bEsci" aria-label="Chiudi e blocca">${ico("lucchetto")}</button>`) + `
    <section class="pag">
      ${cmp.length ? `<h2 class="sez">${ico("torta")} Compleanni <span class="n">prossimi 7 giorni</span></h2><div class="card">${cmp.map(rigaCmp).join("")}</div>` : ""}
      <h2 class="sez">${ico("calendario")} Gare in programma <span class="sp"></span><span class="n">${future.length}</span></h2>
      ${futureTutte.length ? filtri : ""}
      ${future.length ? future.map(card).join("") : futureTutte.length ? `<div class="vuoto">Nessuna gara di questo tipo in programma.</div>` : `<div class="vuoto">Nessuna gara in programma.<br>Creane una con <b>Nuova gara</b>.</div>`}
      ${presInv.length ? `<h2 class="sez">${ico("presenze")} Presenze inviate <span class="sp"></span><span class="n">in attesa del PC</span></h2>
        <div class="card">${presInv.map((x) => `<button class="pinv" data-pd="${esc(x.data)}"><span class="bd giallo">${x.presenti.length}</span>
          <span class="chi"><b>${esc(giornoData(x.data))}</b><small>${x.presenti.length} presenti · tocca per correggere</small></span>${ico("orologio")}</button>`).join("")}</div>` : ""}
      ${D.stagione.archiviata ? `<p class="avviso">${ico("avviso")}<span>La stagione è archiviata sul PC: le modifiche non verranno applicate.</span></p>` : ""}
      <p class="piede">Dati dal PC ${esc(D.pc)} del ${esc(dataIt(D.creato))} ${esc(String(D.creato || "").slice(11, 16))}<br>${esc(S.modello)} · EFM Lite ${VERSIONE}</p>
    </section>
    <nav class="barra"><button class="btn verde" id="bPres">${ico("presenze")} Presenze</button><button class="btn pri" id="bNuova">${ico("piu")} Nuova gara</button></nav>`;
  $("bEsci").onclick = () => { azzera(); schermataAccesso(); };
  $("bImp").onclick = apriImpostazioni;
  if ($("bStat")) $("bStat").onclick = () => { statComp = ""; statApp = new Set(["ROSA"]); apriStat("gare"); };
  $("bNuova").onclick = () => apriGara(null);
  $("bPres").onclick = () => apriCalendario();
  app().querySelectorAll("[data-hc]").forEach((b) => (b.onclick = () => { homeComp = b.dataset.hc; vaiHome(); }));
  app().querySelectorAll("[data-pd]").forEach((b) => (b.onclick = () => apriPresenze(b.dataset.pd)));
  app().querySelectorAll("[data-g]").forEach((b) => (b.onclick = () => {
    const k = b.dataset.g, g = L.find((x) => (x.file || "id" + x.id) === k);
    if (g) apriGara(g);
  }));
  window.scrollTo(0, 0);
}

function badgeRep(p, sm = "") {
  return REP_LET[p.reparto] ? `<span class="bd ${sm} ${p.reparto}" title="${esc(p.ruolo || REP[p.reparto])}">${REP_LET[p.reparto]}</span>` : `<span class="bd ${sm} mute">–</span>`;
}

/* ============================================================
   GARA: dati e convocati
   ============================================================ */
const fileR = (id) => TEL_PREF + "r" + id + ".efm";
const TIPI_EV = { GOL: ["palla", "Gol"], AUTOGOL: ["palla", "Autogol avversario"], SOST: ["cambio", "Sostituzione"], AMM: ["gialla", "Ammonizione"], ESP: ["rossa", "Espulsione"] };
const nomeBreve = (p) => p ? `${p.cognome} ${p.nome ? p.nome[0] + "." : ""}` : "?";

/* ============================================================
   GARA: pagina della gara con Dati, Convocati, Formazione, Compiti, Referto
   ============================================================ */
/* Rubrica delle squadre dal PC (EFM 0.24): n nome, s Società, i indirizzo del campo, sel stagione in corso, l logo */
const squadre = () => S.D?.squadre || (S.D?.avversari || []).map((n) => ({ n, s: "", i: "", sel: true, l: null }));
const sqDi = (nome) => { const n = String(nome || "").trim().toUpperCase(); return n ? squadre().find((x) => x.n.toUpperCase() === n) || null : null; };
const logoSq = (nome, cls = "sqlogo") => { const x = sqDi(nome); return x?.l ? `<img class="${cls}" src="${esc(x.l)}" alt="">` : ""; };
/** Campo proposto: in casa il nostro (Impostazioni › Squadra sul PC), in trasferta quello dell'avversario. */
const campoAuto = (avv, ct) => ct === "T" ? sqDi(avv)?.i || "" : S.D?.casa?.campo || "";
const nomeComp = (forma, nome) => [forma, nome].filter(Boolean).join(" ");
const linkMaps = (luogo) => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(luogo);

function apriGara(g, vistaIniziale = null) {
  S.vista = "gara";
  const nuova = !g;
  const E = g ? JSON.parse(JSON.stringify({ ...g, orig: undefined })) : {
    id: null, uid: crypto.randomUUID(), data: "", avversario: "", campo: "", ora_presentazione: "", ora_inizio: "",
    casa_trasferta: "C", competizione: "CAMP", convocati: [], compiti: { ruoli: {}, note: {} }, durata: S.D.durata_default || 90,
  };
  delete E.orig;
  if (!E.compiti || Array.isArray(E.compiti)) E.compiti = { ruoli: {}, note: {} };
  if (Array.isArray(E.compiti.ruoli)) E.compiti.ruoli = {};
  if (Array.isArray(E.compiti.note)) E.compiti.note = {};
  if (!E.durata) E.durata = S.D.gare.find((x) => x.id === E.id)?.durata || S.D.durata_default || 90;
  const orig = g ? (g.orig ? JSON.parse(JSON.stringify(g.orig)) : null) : null;
  let vista = vistaIniziale || (nuova ? "dati" : "hub"), salvata = !nuova, filtro = "";
  // campo cambiato a mano (matita): vale solo per questa gara e non segue più avversario e casa/trasferta
  let campoMan = !!E.campo && E.campo !== campoAuto(E.avversario, E.casa_trasferta);
  if (!E.campo && !campoMan) E.campo = campoAuto(E.avversario, E.casa_trasferta);
  const conv = new Map((E.convocati || []).map((c) => [c.id, c]));
  const LD = S.D.lista;   // dati della Lista gara (solo se attivati sul PC)
  if (LD && !("lista" in E)) E.lista = null;

  const convocabili = () => S.D.persone.filter((p) => (p.app !== "STAFF" || conv.has(p.id)) && (garaFR || p.app !== "FUORI_ROSA" || conv.has(p.id)))
    .sort((a, b) => REP_ORD.indexOf(a.reparto) - REP_ORD.indexOf(b.reparto) || (a.cognome + a.nome).localeCompare(b.cognome + b.nome));
  const convOrd = () => [...conv.values()].map((c) => ({ ...c, p: persona(c.id) })).filter((c) => c.p)
    .sort((a, b) => (a.n == null) - (b.n == null) || (a.n || 0) - (b.n || 0) || (a.p.cognome + a.p.nome).localeCompare(b.p.cognome + b.p.nome));
  const leggiForm = () => {
    const f = $("fGara");
    if (f) for (const k of ["data", "ora_presentazione", "ora_inizio", "avversario", "campo"]) E[k] = f[k].value.trim();
    app().querySelectorAll("[data-num]").forEach((i) => { const c = conv.get(+i.dataset.num); if (c) c.n = i.value === "" ? null : +i.value; });
    app().querySelectorAll("[data-nota]").forEach((i) => { const t = i.value.trim(); if (t) E.compiti.note[i.dataset.nota] = t; else delete E.compiti.note[i.dataset.nota]; });
  };
  const titolo = () => nuova && !E.data ? "Nuova gara" : E.data ? `${GIORNI[dataDa(E.data).getDay()]} ${dataIt(E.data)}` : "Gara";
  const sotto = () => E.avversario ? (E.casa_trasferta === "T" ? "in trasferta · " : "in casa · ") + E.avversario : (nuova ? "da salvare su Drive" : "");
  const nCompiti = () => Object.entries(E.compiti.ruoli).reduce((t, [, v]) => t + v.filter((id) => conv.has(id)).length, 0);
  const titolari = () => [...conv.values()].filter((c) => c.n >= 1 && c.n <= 11).length;

  /** controlli come sul PC: numeri 1–99 non ripetuti, un capitano, un vice */
  const erroriFormazione = () => {
    const visti = {}, err = [];
    for (const c of conv.values()) {
      if (c.n == null) continue;
      if (!Number.isInteger(c.n) || c.n < 1 || c.n > 99) err.push(`numero ${c.n} non valido (1-99)`);
      else if (visti[c.n]) err.push(`il numero ${c.n} è assegnato due volte`);
      visti[c.n] = true;
      if (c.c && c.v) err.push(`${nomeBreve(persona(c.id))} non può essere capitano e vice`);
    }
    if ([...conv.values()].filter((c) => c.c).length > 1) err.push("c'è più di un capitano");
    if ([...conv.values()].filter((c) => c.v).length > 1) err.push("c'è più di un vice capitano");
    return err;
  };

  const tile = (v, ic, nome, stato, dis = "") => `<button class="tile ${dis ? "dis" : ""}" data-v="${v}" ${dis ? `data-dis="${esc(dis)}"` : ""}>
    <span class="ti">${ico(ic)}</span><span class="tt"><b>${nome}</b><small>${stato}</small></span>${ico("succ")}</button>`;

  const disegna = () => {
    leggiForm();
    S.vista = "gara";
    const n = conv.size;
    const barra = `<nav class="barra"><button class="btn" id="bReport">${ico("report")} Report</button><button class="btn pri" id="bSalva">${ico("nuvola")} Salva</button></nav>`;
    let corpo = "";
    if (vista === "hub") {
      const cap = [...conv.values()].find((c) => c.c), oggi = isoOggi();
      const R = E.id ? (S.ref[E.id] || S.pend[fileR(E.id)]?.p) : null;
      const refStato = !E.id ? "si potrà fare quando la gara sarà sul PC" : E.data !== oggi ? `disponibile il giorno della gara (${dataIt(E.data)})`
        : R ? (R.chiuso ? "inviato al PC con Fine gara" : `in corso · ${R.eventi.length} eventi`) : "da compilare";
      corpo = `<div class="card riass">
          <div><b>${esc(giornoData(E.data || oggi))}</b>${E.ora_inizio ? ` · ore ${esc(E.ora_inizio)}` : ""}</div>
          <div class="muted">${E.casa_trasferta === "T" ? "In trasferta" : "In casa"} · ${esc(COMP[E.competizione]?.[1] || "")}</div>
          ${E.avversario ? `<div class="avvriga">${logoSq(E.avversario)}<b>${esc(E.avversario)}</b></div>` : ""}
          ${E.campo ? `<div class="mapsriga"><a class="maps" href="${esc(linkMaps(E.campo))}" target="_blank" rel="noopener">${ico("posizione")}<span>${esc(E.campo)}</span><small>Maps</small></a>
            <button class="ib" id="bMapsCond" aria-label="Condividi il link della mappa">${ico("condividi")}</button></div>` : ""}</div>
        <div class="tiles">
          ${tile("dati", "calendario", "Dati gara", E.data ? `${dataIt(E.data)}${E.ora_presentazione ? " · pres. " + esc(E.ora_presentazione) : ""}` : "da compilare")}
          ${tile("conv", "persone", "Convocati", n ? `${n} convocati` : "nessuno")}
          ${tile("form", "maglia", "Formazione", n ? `${titolari()} titolari (1-11)${cap ? " · C: " + esc(nomeBreve(persona(cap.id))) : ""}` : "prima i convocati", n ? "" : "Scegli prima i convocati.")}
          ${tile("comp", "bersaglio", "Compiti", n ? (nCompiti() ? `${nCompiti()} posti assegnati` : "da assegnare") : "prima i convocati", n ? "" : "Scegli prima i convocati.")}
          ${LD ? tile("lista", "distinta", "Lista gara", !titolari() ? "prima la formazione" : E.lista ? "pronta" + (E.lista.distinta ? " · n° " + esc(E.lista.distinta) : "") : "proposta dal PC, da controllare", titolari() ? "" : "Assegna prima i numeri di maglia in Formazione.") : ""}
          ${tile("loc", "immagine", "Locandina", E.data ? "immagine della gara da condividere" : "prima la data", E.data ? "" : "Indica prima la data della gara.")}
          ${tile("ref", "fischietto", "Referto", refStato, !E.id ? "La gara nuova deve prima arrivare al PC: il referto si fa sulle gare già presenti sul PC." : E.data !== oggi ? "Il referto si compila dal telefono solo il giorno della gara." : "")}
        </div>`;
    } else if (vista === "dati") {
      corpo = `<form id="fGara" autocomplete="off" onsubmit="return false">
        <label class="campo"><span>Data</span><input type="date" name="data" value="${esc(E.data)}" min="${isoOggi()}" required></label>
        <div class="due">
          <label class="campo"><span>Ora presentazione</span><input type="time" name="ora_presentazione" value="${esc(E.ora_presentazione)}"></label>
          <label class="campo"><span>Ora inizio gara</span><input type="time" name="ora_inizio" value="${esc(E.ora_inizio)}"></label>
        </div>
        <label class="campo"><span>Avversario</span><div class="avvbox"><span id="avvLogo">${logoSq(E.avversario)}</span><input name="avversario" list="lAvv" value="${esc(E.avversario)}" autocapitalize="characters" placeholder="${squadre().some((x) => x.sel) ? "tocca per l'elenco o scrivi" : ""}"></div></label>
        <div class="campo"><span>Campo (luogo) <small class="muted" id="campoInfo"></small></span><div class="campobox">
          <input name="campo" id="campoIn" list="lCampi" value="${esc(E.campo)}" ${campoMan ? "" : "readonly"} class="${campoMan ? "" : "auto"}">
          ${campoMan ? `<button type="button" class="ib" id="campoAuto" aria-label="Torna al campo proposto">${ico("annulla")}</button>` : `<button type="button" class="ib" id="campoMod" aria-label="Cambia il campo solo per questa gara">${ico("matita")}</button>`}
          ${E.campo ? `<a class="ib" id="campoMaps" href="${esc(linkMaps(E.campo))}" target="_blank" rel="noopener" aria-label="Apri in Google Maps">${ico("posizione")}</a>` : ""}</div></div>
        <div class="campo"><span>Si gioca</span><div class="seg" id="sCT">
          <button type="button" data-v="C" class="${E.casa_trasferta !== "T" ? "on" : ""}">${ico("casa")} In casa</button>
          <button type="button" data-v="T" class="${E.casa_trasferta === "T" ? "on" : ""}">${ico("trasferta")} In trasferta</button></div></div>
        <div class="campo"><span>Competizione</span><div class="seg" id="sComp">
          ${Object.entries(COMP).map(([k, [ic, nome]]) => `<button type="button" data-v="${k}" class="${E.competizione === k ? "on" : ""}">${ico(ic)} ${nome}</button>`).join("")}</div></div>
        <datalist id="lAvv"></datalist>
        <datalist id="lCampi">${S.D.campi.map((x) => `<option value="${esc(x)}">`).join("")}</datalist>
      </form>`;
    } else if (vista === "conv") {
      corpo = `<div class="riep" id="riep"><span>${riep()}</span><span class="sp"></span>
        ${n ? `<button class="btn" id="bNessuno" style="min-height:40px">Togli tutti</button>` : ""}</div>
      ${interFR(S.D.persone.filter((p) => p.app === "FUORI_ROSA").length)}
      <label class="campo cerca"><input type="search" id="cerca" placeholder="Cerca per cognome…" value="${esc(filtro)}"></label>
      <div id="elenco">${elenco(convocabili())}</div>`;
    } else if (vista === "form") {
      const tutti = convOrd(), nFRc = tutti.filter((x) => x.p.app === "FUORI_ROSA").length, err = erroriFormazione();
      const L = garaFR ? tutti : tutti.filter((x) => x.p.app !== "FUORI_ROSA");
      corpo = `<div class="riep"><span id="rForm"><b>${titolari()}</b> titolari (numeri 1-11) su ${n} convocati</span></div>
        <p class="avviso err" id="eForm" ${err.length ? "" : "hidden"}>${ico("avviso")}<span>${esc(err.join("; "))}</span></p>
        ${interFR(nFRc, "convocati")}
        <p class="nota">Scrivi il numero di maglia: dall'1 all'11 sono i titolari (servono al PC per i minuti giocati). Tocca <b>C</b> per il capitano e <b>V</b> per il vice.</p>
        <div class="lista">${L.map(({ id, n: num, c, v, p }) => `<div class="rform">
          <input class="num" type="number" inputmode="numeric" min="1" max="99" data-num="${id}" value="${num ?? ""}" aria-label="Numero di ${esc(p.cognome)}">
          ${badgeRep(p, "sm")}<span class="nome"><b>${esc(p.cognome)}</b> ${esc(p.nome)}<small>${esc(p.ruolo || "")}</small></span>
          <button class="cv ${c ? "on" : ""}" data-cap="${id}" aria-pressed="${!!c}" aria-label="Capitano">C</button>
          <button class="cv ${v ? "on" : ""}" data-vice="${id}" aria-pressed="${!!v}" aria-label="Vice capitano">V</button></div>`).join("")}</div>`;
    } else if (vista === "lista") {
      corpo = vistaLista(E, conv);
    } else if (vista === "comp") {
      const L = convOrd();
      const opz = (sel) => `<option value="">—</option>` + L.map(({ id, n: num, p }) => `<option value="${id}" ${sel === id ? "selected" : ""}>${num != null ? num + " · " : ""}${esc(p.cognome)} ${esc(p.nome)}</option>`).join("");
      const D = Object.fromEntries((S.D.compiti_def || []).map((x) => [x.id, x]));
      const sez = (X) => {
        if (!X) return "";
        let gruppo = null, out = "";
        for (const r of X.ruoli) {
          if (r.g && r.g !== gruppo) { gruppo = r.g; out += `<div class="cpg">${esc(r.g)}</div>`; }
          const v = (E.compiti.ruoli[r.k] || []).filter((id) => conv.has(id));
          out += `<div class="cpr"><span class="cpl">${esc(r.l)}</span><div class="cps">${Array.from({ length: r.n }, (_, i) =>
            `<label>${r.ord ? `<i>${i + 1}°</i>` : ""}<select data-r="${r.k}" data-i="${i}">${opz(v[i])}</select></label>`).join("")}</div></div>`;
        }
        return `<details class="card cpsez" ${Object.keys(E.compiti.ruoli).some((k) => X.ruoli.some((r) => r.k === k)) || X.id === "bar" ? "open" : ""}>
          <summary>${esc(X.titolo)}<span class="n">${X.ruoli.reduce((t, r) => t + (E.compiti.ruoli[r.k] || []).filter((id) => conv.has(id)).length, 0)}</span></summary>
          ${out}<label class="campo" style="margin:10px 0 0"><span>Nota</span><input data-nota="${X.id}" value="${esc(E.compiti.note[X.id] || "")}" maxlength="300" placeholder="facoltativa"></label></details>`;
      };
      corpo = `<p class="nota">Si sceglie tra i ${n} convocati; nello stesso compito un giocatore non si ripete.</p>${sez(D.bar)}${sez(D.pun)}${sez(D.ac)}${sez(D.af)}`;
    }
    const nomiVista = { dati: "Dati gara", conv: "Convocati", form: "Formazione", comp: "Compiti", lista: "Lista gara" };
    app().innerHTML = testata(vista === "hub" ? titolo() : nomiVista[vista], vista === "hub" ? sotto() : titolo() + (E.avversario ? " · " + E.avversario : ""),
      `<button class="ib" id="bInd" aria-label="Indietro">${ico("indietro")}</button>`) + `
    <section class="pag">
      ${g?.attesa && vista === "hub" ? `<p class="avviso">${ico("orologio")}<span>Modifiche già inviate dal telefono: il PC le applicherà all'apertura (se intanto la gara è cambiata anche sul PC, ti chiederà quale versione tenere).</span></p>` : ""}
      ${!salvata && vista === "hub" ? `<p class="avviso">${ico("avviso")}<span>Ci sono modifiche <b>non salvate</b>: premi Salva per mandarle al PC.</span></p>` : ""}
      ${corpo}
    </section>${barra}`;
    $("bInd").onclick = () => { leggiForm(); if (vista !== "hub" && (!nuova || E.data)) { vista = "hub"; disegna(); window.scrollTo(0, 0); } else esci(); };
    if ($("cGFR")) $("cGFR").onchange = (e) => { leggiForm(); garaFR = e.target.checked; disegna(); };
    $("bSalva").onclick = salva;
    $("bReport").onclick = () => { leggiForm(); E.convocati = [...conv.values()]; if (!E.data) { toast("Indica prima la data della gara.", true); vista = "dati"; disegna(); return; } report(E, salvata, () => { disegna(); }); };
    if ($("bMapsCond")) $("bMapsCond").onclick = () => condividiMappa(E);
    if (vista === "hub") app().querySelectorAll(".tile").forEach((b) => (b.onclick = () => {
      if (b.dataset.dis) return toast(b.dataset.dis, true);
      if (b.dataset.v === "loc") { leggiForm(); return apriLocandina(E, () => disegna()); }
      if (b.dataset.v === "ref") {
        if (!salvata) return toast("Salva prima la gara: il referto usa convocati e formazione salvati.", true);
        return apriReferto(E, () => apriGara(S.D && gare().find((x) => x.id === E.id) || g, "hub"));
      }
      vista = b.dataset.v; disegna(); window.scrollTo(0, 0);
    }));
    if (vista === "dati") {
      $("sCT").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; leggiForm(); E.casa_trasferta = b.dataset.v; if (!campoMan) $("campoIn").value = campoAuto(E.avversario, E.casa_trasferta); salvata = false; disegna(); };
      // avversario: a campo vuoto le squadre della stagione; scrivendo, tutta la rubrica
      const aIn = $("fGara").avversario, cIn = $("campoIn");
      const elenco = () => {
        const q = aIn.value.trim(), L = squadre();
        $("lAvv").innerHTML = (q ? L : L.filter((x) => x.sel)).map((x) => `<option value="${esc(x.n)}" label="${esc(nomeComp(x.s, x.n) + (x.i ? " · " + x.i : ""))}">`).join("");
      };
      const info = () => {
        const auto = campoAuto(aIn.value, E.casa_trasferta);
        $("campoInfo").textContent = campoMan ? "· solo per questa gara" : E.casa_trasferta === "T" ? (auto ? "· dell'avversario" : aIn.value.trim() ? "· indirizzo non in rubrica" : "") : auto ? "· il nostro campo" : "";
      };
      aIn.oninput = () => {
        elenco(); $("avvLogo").innerHTML = logoSq(aIn.value);
        if (!campoMan) cIn.value = campoAuto(aIn.value, E.casa_trasferta);
        info();
      };
      elenco(); info();
      if ($("campoMod")) $("campoMod").onclick = () => { leggiForm(); campoMan = true; disegna(); const c = $("campoIn"); c.focus(); c.select(); };
      if ($("campoAuto")) $("campoAuto").onclick = () => { leggiForm(); campoMan = false; $("campoIn").value = campoAuto(E.avversario, E.casa_trasferta); salvata = false; disegna(); };
      $("sComp").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; E.competizione = b.dataset.v; salvata = false; disegna(); };
      $("fGara").oninput = () => { salvata = false; };
    }
    if (vista === "conv") {
      $("cerca").oninput = (e) => { filtro = e.target.value; $("elenco").innerHTML = elenco(convocabili()); };
      if ($("bNessuno")) $("bNessuno").onclick = () => { if (confirm("Togliere tutti i convocati?")) { conv.clear(); salvata = false; disegna(); } };
      $("elenco").onclick = (e) => {
        const r = e.target.closest("[data-p]");
        if (!r) return;
        const id = +r.dataset.p;
        if (conv.has(id)) conv.delete(id); else conv.set(id, { id, n: null, c: 0, v: 0 });
        salvata = false;
        r.classList.toggle("on", conv.has(id));
        r.setAttribute("aria-pressed", conv.has(id));
        $("riep").firstElementChild.outerHTML = `<span>${riep()}</span>`;
      };
    }
    if (vista === "form") {
      app().querySelector(".pag").oninput = () => { salvata = false; };
      // al cambio di un numero si aggiornano solo conteggio e avvisi (ridisegnare farebbe perdere il tocco su C/V)
      app().querySelector(".pag").addEventListener("change", () => {
        leggiForm();
        const err = erroriFormazione();
        $("rForm").innerHTML = `<b>${titolari()}</b> titolari (numeri 1-11) su ${conv.size} convocati`;
        $("eForm").hidden = !err.length; $("eForm").lastElementChild.textContent = err.join("; ");
        const usati = {};
        app().querySelectorAll("[data-num]").forEach((i) => { if (i.value) usati[i.value] = (usati[i.value] || 0) + 1; });
        app().querySelectorAll("[data-num]").forEach((i) => i.classList.toggle("doppio", !!i.value && usati[i.value] > 1));
      });
      app().querySelectorAll("[data-cap],[data-vice]").forEach((b) => (b.onclick = () => {
        leggiForm();
        const id = +(b.dataset.cap || b.dataset.vice), k = b.dataset.cap ? "c" : "v", c = conv.get(id), era = c[k];
        for (const x of conv.values()) x[k] = 0;        // un solo capitano e un solo vice
        c[k] = era ? 0 : 1;
        if (c[k]) c[k === "c" ? "v" : "c"] = 0;
        salvata = false;
        disegnaMantieniScroll();
      }));
    }
    if (vista === "lista") {
      const L = () => (E.lista = E.lista ? E.lista : JSON.parse(JSON.stringify(E.lista_prop || { distinta: "", assistente: null, ruoli: {}, doc: {}, note: "" })));
      const cambia = () => { salvata = false; };
      app().querySelectorAll("[data-ld]").forEach((i) => (i.onchange = () => {
        const l = L(), k = i.dataset.ld;
        if (k === "distinta" || k === "note") l[k] = i.value.trim();
        else if (k === "assistente") l.assistente = i.value ? +i.value : null;
        else if (k.startsWith("r:")) l.ruoli[k.slice(2)] = i.value ? +i.value : null;
        else if (k.startsWith("d:")) { const pid = k.slice(2); if (i.value === i.dataset.prop) delete l.doc[pid]; else l.doc[pid] = +i.value; }
        cambia();
        if (k === "assistente" || k.startsWith("r:")) disegna();   // mostra i documenti della persona scelta
      }));
      $("bStLista").onclick = () => { leggiForm(); stampaLista(E, conv); };
    }
    if (vista === "comp") {
      app().querySelector(".pag").oninput = () => { salvata = false; };
      app().querySelectorAll("select[data-r]").forEach((s) => (s.onchange = () => {
        const k = s.dataset.r;
        if (s.value) app().querySelectorAll(`select[data-r="${k}"]`).forEach((o) => { if (o !== s && o.value === s.value) o.value = ""; });
        E.compiti.ruoli[k] = [...app().querySelectorAll(`select[data-r="${k}"]`)].map((o) => +o.value).filter(Boolean);
        if (!E.compiti.ruoli[k].length) delete E.compiti.ruoli[k];
        salvata = false;
        const sm = s.closest("details").querySelector("summary .n");
        const sezK = [...s.closest("details").querySelectorAll("select[data-r]")].map((o) => o.dataset.r);
        sm.textContent = [...new Set(sezK)].reduce((t, kk) => t + (E.compiti.ruoli[kk] || []).length, 0);
      }));
    }
  };
  const disegnaMantieniScroll = () => { const y = window.scrollY; disegna(); window.scrollTo(0, y); };

  const riep = () => {
    const eta = [...conv.keys()].map(persona).filter((p) => p?.nascita && E.data).map((p) => etaA(p.nascita, E.data));
    return `<b>${conv.size}</b> convocati${eta.length ? ` · età media <b>${(eta.reduce((a, b) => a + b, 0) / eta.length).toFixed(1).replace(".", ",")}</b>` : ""}`;
  };
  const elenco = (L) => {
    const f = filtro.trim().toUpperCase();
    const vis = f ? L.filter((p) => (p.cognome + " " + p.nome).toUpperCase().includes(f)) : L;
    if (!vis.length) return `<div class="vuoto">Nessun giocatore${f ? " trovato" : " in rosa"}.</div>`;
    let out = "", rep = null, gruppo = [];
    const chiudi = () => { if (gruppo.length) out += `<div class="rep"><span>${REP[rep] || rep}</span><span>${gruppo.length}</span></div><div class="lista">${gruppo.join("")}</div>`; gruppo = []; };
    for (const p of vis) {
      const rp = p.app === "STAFF" ? "-" : p.reparto;
      if (rp !== rep) { chiudi(); rep = rp; }
      const on = conv.has(p.id), st = STATO[p.stato];
      gruppo.push(`<button class="riga ${on ? "on" : ""} ${st ? "no" : ""}" data-p="${p.id}" aria-pressed="${on}">
        <span class="sel">${ico("fatto")}</span>${badgeRep(p, "sm")}
        <span class="nome"><b>${esc(p.cognome)}</b> ${esc(p.nome)}<small>${esc(p.ruolo || "")}${p.nascita ? " · " + p.nascita.slice(0, 4) : ""}${p.app === "FUORI_ROSA" ? " · fuori rosa" : ""}</small></span>
        <span class="ext">${st ? `<span class="bd sm ${st[0]}" title="${esc(p.stato)}">${ico(st[1])}</span>` : ""}</span></button>`);
    }
    chiudi();
    return out;
  };

  const esci = () => {
    leggiForm();
    if (!salvata && !confirm("Le modifiche non sono state salvate su Drive. Uscire lo stesso?")) return;
    vaiHome();
  };

  const salva = async () => {
    leggiForm();
    E.convocati = [...conv.values()].sort((a, b) => a.id - b.id);
    if (!E.data) { toast("La data della gara è obbligatoria.", true); vista = "dati"; disegna(); return; }
    if (E.data < isoOggi()) { toast("Dal telefono si programmano solo gare da oggi in poi.", true); vista = "dati"; disegna(); return; }
    if (E.ora_presentazione && E.ora_inizio && E.ora_presentazione > E.ora_inizio) { toast("L'ora di presentazione deve essere prima dell'inizio gara.", true); vista = "dati"; disegna(); return; }
    const err = erroriFormazione();
    if (err.length) { toast("Formazione: " + err.join("; ") + ".", true); vista = "form"; disegna(); return; }
    // i compiti valgono solo per chi è convocato
    const ruoli = {};
    for (const [k, v] of Object.entries(E.compiti.ruoli)) { const f = v.filter((id) => conv.has(id)); if (f.length) ruoli[k] = f; }
    E.compiti = { ruoli, note: { ...E.compiti.note } };
    const b = $("bSalva");
    b.disabled = true; b.innerHTML = `<span class="giro"></span> Salvo…`;
    try {
      const nome = nomeFile(E);
      const p = {
        v: 1, tipo: "gara", telefono: S.modello, dispositivo: S.disp, creato: new Date().toISOString(), stagione_id: S.D.stagione.id,
        uid: E.id ? null : E.uid,
        gara: { id: E.id || null, data: E.data, avversario: E.avversario, campo: E.campo, ora_presentazione: E.ora_presentazione, ora_inizio: E.ora_inizio,
                casa_trasferta: E.casa_trasferta, competizione: E.competizione, convocati: E.convocati, compiti: E.compiti, durata: E.durata,
                ...(LD ? { lista: E.lista ?? null } : {}) },
        originale: orig,
      };
      const prima = S.pend[nome];
      const r = await carica(nome, S.lite.parents[0], chiudiFile(JSON.stringify(p)), prima?.id);
      S.pend[nome] = { id: r.id || prima?.id, p };
      salvata = true;
      g = { ...p.gara, attesa: true, file: nome, orig, uid: p.uid, lista_prop: E.lista_prop, note: E.note };
      toast("Salvata su Google Drive: il PC la prenderà all'apertura dell'app.");
      disegna();
    } catch (e) {
      b.disabled = false; b.innerHTML = `${ico("nuvola")} Salva`;
      if (e instanceof ErroreAccesso) return riaccedi();
      toast(e.message, true);
    }
  };

  disegna();
  window.scrollTo(0, 0);
}

/* ============================================================
   LISTA GARA (distinta per l'arbitro): giocatori dalla Formazione in ordine di maglia,
   assistente dell'arbitro (staff o giocatore) e staff. Stampa A4 come sul PC:
   stampante Wi-Fi oppure "Salva come PDF" (poi si manda per WhatsApp o mail).
   ============================================================ */
const docTess = (d) => /^tess/i.test(d.tipo || "");
/** "ASD PROVA - ASD AVVERSARI": nella Lista gara le squadre con Società + nome. */
function incontroLista(E) {
  const noi = nomeComp(S.D.casa?.societa, S.D.stagione.squadra), x = sqDi(E.avversario), avv = E.avversario ? nomeComp(x?.s, x?.n || E.avversario) : "…";
  return (E.casa_trasferta === "T" ? `${avv} - ${noi}` : `${noi} - ${avv}`).toUpperCase();
}
function docLista(pid, L, data, tess) {
  const docs = S.D.lista?.anag?.[pid]?.docs || [];
  const scelto = docs.find((d) => d.id === (L?.doc || {})[pid]);
  if (scelto) return scelto;
  const v = docs.filter((d) => !d.scadenza || d.scadenza >= data);
  return (tess && v.find(docTess)) || v[0] || docs[0] || null;
}
const docTxt = (d) => d ? `${d.tipo} ${d.numero}${d.rilasciato ? " · " + d.rilasciato : ""}` : "";
const listaGioc = (conv) => [...conv.values()].filter((c) => c.n != null).sort((a, b) => a.n - b.n).map((c) => ({ ...c, p: persona(c.id) })).filter((c) => c.p);

function vistaLista(E, conv) {
  const LD = S.D.lista, L = E.lista || E.lista_prop || { ruoli: {}, doc: {} }, data = E.data || isoOggi();
  const gioc = listaGioc(conv), staff = S.D.persone.filter((p) => p.app === "STAFF");
  const nome = (p) => `${p.cognome} ${p.nome}`;
  const selDoc = (pid, tess) => {
    const docs = LD.anag?.[pid]?.docs || [];
    if (!docs.length) return `<span class="lgerr">manca il documento</span>`;
    const L0 = { ...L, doc: {} }, prop = docLista(pid, L0, data, tess), sc = docLista(pid, L, data, tess);
    return `<select data-ld="d:${pid}" data-prop="${prop?.id || ""}" class="${sc?.scadenza && sc.scadenza < data ? "lgscad" : ""}">${docs.map((d) => `<option value="${d.id}" ${d.id === sc?.id ? "selected" : ""}>${esc(docTxt(d))}${d.scadenza && d.scadenza < data ? " (scaduto)" : ""}</option>`).join("")}</select>`;
  };
  const opz = (L_, sel) => L_.map((p) => `<option value="${p.id}" ${+sel === p.id ? "selected" : ""}>${esc(nome(p))}${p.app === "STAFF" && p.categoria ? " · " + esc(p.categoria) : ""}</option>`).join("");
  const infoStaff = (pid) => { if (!pid) return ""; const a = LD.anag?.[pid] || {}; return `<div class="lginfo">${a.tst ? `Sett. Tecn. N° <b>${esc(a.tst)}</b>` : a.m ? `Matr. <b>${esc(a.m)}</b>` : `<span class="lgerr">manca la matricola</span>`}</div>${selDoc(pid, !a.tst)}`; };
  return `<div class="card lgint">
      <small>${esc(LD.ente || "")}</small><b>${esc(LD.societa || "")}</b>
      <div class="muted">${esc(incontroLista(E))}</div>
      ${E.note ? `<div class="muted small">del campionato ${esc(E.note)}</div>` : ""}
      <label class="campo"><span>Distinta n° <small class="muted">(se c'è)</small></span><input data-ld="distinta" value="${esc(L.distinta || "")}" inputmode="numeric" maxlength="30"></label>
    </div>
    <h3 class="sez">Giocatori (${gioc.length})</h3>
    <div class="card lgg">${gioc.map((c) => { const a = LD.anag?.[c.id] || {}; return `<div class="lgr">
        <span class="lgn">${c.n}</span>
        <span class="lgp"><span><b>${esc(c.p.cognome)}</b> ${esc(c.p.nome)}${c.c ? ' <b class="lgcv">C</b>' : c.v ? ' <b class="lgcv">V</b>' : ""}</span>
          <small>${c.p.nascita ? dataIt(c.p.nascita) : '<span class="lgerr">manca la data di nascita</span>'} · ${a.m ? "matr. " + esc(a.m) : '<span class="lgerr">manca la matricola</span>'}</small>
          ${selDoc(c.id, false)}</span></div>`; }).join("")}</div>
    <h3 class="sez">Assistente dell'arbitro</h3>
    <div class="card lgs"><select data-ld="assistente"><option value="">–</option><optgroup label="Staff">${opz(staff, L.assistente)}</optgroup><optgroup label="Giocatori">${opz(S.D.persone.filter((p) => p.app !== "STAFF"), L.assistente)}</optgroup></select>${infoStaff(L.assistente)}</div>
    <h3 class="sez">Staff</h3>
    ${Object.entries(LD.ruoli || {}).map(([k, t]) => `<div class="card lgs"><span class="lgt">${esc(t)}</span><select data-ld="r:${k}"><option value="">–</option>${opz(staff, L.ruoli?.[k])}</select>${infoStaff(L.ruoli?.[k])}</div>`).join("")}
    <label class="campo"><span>Note</span><input data-ld="note" value="${esc(L.note || "")}" maxlength="300"></label>
    <button class="btn lg" id="bStLista">${ico("report")} Stampa / PDF</button>
    <p class="nota">Si apre la stampa del telefono: scegli una stampante Wi-Fi oppure <b>Salva come PDF</b>, poi il PDF si manda come allegato con WhatsApp o la mail.
      Le modifiche alla lista arrivano al PC con <b>Salva</b>.</p>`;
}

/** Stampa A4 della Lista gara, uguale a quella del PC. */
function stampaLista(E, conv) {
  const LD = S.D.lista, L = E.lista || E.lista_prop || { ruoli: {}, doc: {} }, data = E.data || isoOggi();
  const per = (id) => persona(id), nomeM = (p) => (p.cognome + " " + p.nome).toUpperCase();
  const dmy = (iso) => iso ? iso.split("-").reverse().join("/") : "";
  const g = listaGioc(conv), perNum = {};
  g.forEach((c) => (perNum[c.n] = perNum[c.n] || c));
  const righe = Math.max(24, ...g.map((c) => c.n)), hR = righe > 24 ? Math.max(4.6, 6.3 * 24 / righe) : 6.3;
  const col = [9, 18, 42, 12, 19, 10, 22, 30, 12, 12].map((w) => `<col style="width:${(w / 186 * 100).toFixed(3)}%">`).join("");
  let corpo = "";
  for (let n = 1; n <= righe; n++) {
    const c = perNum[n], a = c ? LD.anag?.[c.id] || {} : {}, d = c ? docLista(c.id, L, data, false) : null;
    corpo += `<tr><td class="c rn"><span class="rnum">${n}</span></td><td class="c">${c ? dmy(c.p.nascita) : ""}</td><td class="nm">${c ? esc(nomeM(c.p)) : ""}</td>
      <td class="c">${c ? (c.c ? "C" : c.v ? "V" : "") : ""}</td><td class="c">${esc(a.m || "")}</td><td class="c">${d ? esc(d.tipo) : ""}</td><td>${d ? esc(d.numero) : ""}</td><td class="ril">${d ? esc(d.rilasciato || "") : ""}</td><td></td><td></td></tr>`;
  }
  const as = L.assistente ? per(L.assistente) : null, aa = as ? LD.anag?.[as.id] || {} : {}, ad = as ? docLista(as.id, L, data, !aa.tst) : null;
  corpo += `<tr class="as"><td class="lab" colspan="2">Assistente<br>dell'Arbitro</td><td colspan="2">${as ? esc(nomeM(as)) + (as.nascita ? ` (${dmy(as.nascita)})` : "") : ""}</td>
    <td class="c">${esc(aa.m || "")}</td><td class="c">${ad ? esc(ad.tipo) : ""}</td><td>${ad ? esc(ad.numero) : ""}</td><td colspan="3">${ad ? esc(ad.rilasciato || "") + (as.app === "STAFF" && as.categoria ? ` (${esc(as.categoria)})` : "") : ""}</td></tr>`;
  const destra = (p) => {
    if (!p) return "";
    const a = LD.anag?.[p.id] || {}, d = docLista(p.id, L, data, !a.tst);
    if (a.tst) return `Matr. Sett. Tecn. FIGC N° ${esc(a.tst)}${d ? " " + esc(d.tipo) + " " + esc(d.numero) : ""}`;
    let o = a.m ? `Matr. N° ${esc(a.m)}` : "";
    if (d) o += (o ? " " : "") + (docTess(d) ? `Tessera ${esc(d.rilasciato || "")} N° ${esc(d.numero)}` : `${esc(d.tipo)} ${esc(d.numero)}`);
    return o;
  };
  const staff = Object.entries(LD.ruoli || {}).map(([k, t]) => { const p = L.ruoli?.[k] ? per(L.ruoli[k]) : null;
    return `<div><span>${k === "uff" ? '<i class="ast">*</i>' : ""}${esc(t)}: ${p ? esc(nomeM(p)) : ""}</span><span>${destra(p)}</span></div>`; }).join("");
  document.getElementById("stampa")?.remove();
  const el = document.createElement("div");
  el.id = "stampa"; el.className = "lgstampa";
  el.innerHTML = `<div class="lfg" style="--h:${hR}mm">
    <div class="lhead"><div>${LD.logo ? `<img src="${esc(LD.logo)}" alt="">` : ""}</div>
      <div class="c"><div class="n">${L.distinta ? "Distinta n° " + esc(L.distinta) : "&nbsp;"}</div><b>${esc(LD.ente || "")}</b><div class="soc">${esc(LD.societa || "")}</div></div>
      <div class="dx">${S.D.logo ? `<img src="${esc(S.D.logo)}" alt="">` : ""}</div></div>
    <div class="llato">Le indicazioni che seguono il nominativo sono: (Tess.) Tesseramento in corso, (R) Riserva, (P) Portiere</div>
    <div class="lcor">
      <div class="lint"><div>Distinta dei/delle giuocatori/trici partecipanti alla gara <b class="g">${esc(incontroLista(E))}</b></div>
        <div>del campionato <b>${esc(E.note || "")}</b></div><div>da disputare il <b>${dmy(E.data)} ${esc(E.ora_inizio || "")}</b></div><div>presso <b>${esc((E.campo || "").toUpperCase())}</b></div></div>
      <table><colgroup>${col}</colgroup><thead>
        <tr><th rowspan="2">N° del<br>Ruolo</th><th rowspan="2">Data di nascita</th><th rowspan="2">Cognome e nome</th><th rowspan="2">Capitano<br>V. Cap.</th><th rowspan="2">N. Matricola<br>F.I.G.C.</th><th colspan="3">Documento di identificazione</th><th rowspan="2">Espulsi</th><th rowspan="2">Ammoniti</th></tr>
        <tr><th>Tipo</th><th>Numero</th><th>Rilasciato</th></tr></thead><tbody>${corpo}</tbody></table>
      <div class="lstaff">${staff}</div>
      <div class="lnota">NOTE ${L.note ? esc(L.note) : '<span class="p">' + ".".repeat(150) + "</span>"}</div>
      <div class="lpic"><div class="p1"><i class="ast">*</i>obbligatorio per le gare organizzate in ambito nazionale, facoltativo per le gare organizzate in ambito regionale e dal Settore per l'Attività Giovanile e Scolastica</div>
        <div class="p2">Le persone qui sopra elencate possono essere ammesse solo se munite delle prescritte tessere valide per l'annata in corso.</div></div>
    </div>
    <div class="ldich">Il sottoscritto Dirigente accompagnatore ufficiale dichiara che i giuocatori/trici sopraindicati sono regolarmente tesserati e partecipano alla gara sotto la responsabilità della Società di appartenenza, giusto le norme vigenti.</div>
    <div class="lfirme"><span>V° L'ARBITRO</span><span>IL DIRIGENTE ACCOMPAGNATORE UFFICIALE</span></div></div>`;
  document.body.appendChild(el);
  const togli = () => { el.remove(); window.removeEventListener("afterprint", togli); };
  window.addEventListener("afterprint", togli);
  const imgs = [...el.querySelectorAll("img")].filter((i) => !i.complete);
  const vai = () => { try { window.print(); } catch (e) { togli(); toast("La stampa non è disponibile su questo telefono.", true); } };
  if (imgs.length) { let n = imgs.length; imgs.forEach((i) => (i.onload = i.onerror = () => { if (--n === 0) vai(); })); } else vai();
}

/* ============================================================
   REFERTO: scritto a mano come sulla carta, solo il giorno della gara.
   Il PC lo applica quando si preme "Fine gara".
   ============================================================ */
function erroriReferto(R, G) {
  const conv = new Map((G.convocati || []).map((c) => [c.id, c]));
  const staff = new Set(S.D.persone.filter((p) => p.app === "STAFF").map((p) => p.id));
  const durata = R.durata_base + (R.recupero || 0);
  const nome = (id) => nomeBreve(persona(id));
  if (!conv.size) return ["mancano i convocati"];
  if (durata < 10 || durata > 130) return ["durata della gara non valida"];
  for (const e of R.eventi) {
    const et = TIPI_EV[e.tipo]?.[1] || e.tipo, m = e.minuto;
    if (m != null && (m < 0 || m > durata + 30)) return [`${et}: minuto ${m} non valido`];
    if (e.tipo === "AUTOGOL") continue;
    if (!e.giocatore_id) return [`${et}${m != null ? ` al ${m}'` : ""}: manca il giocatore`];
    if (!conv.has(e.giocatore_id) && !(["AMM", "ESP"].includes(e.tipo) && staff.has(e.giocatore_id))) return [`${et}: ${nome(e.giocatore_id)} non è tra i convocati`];
    if (e.tipo === "SOST") {
      if (m == null) return ["per ogni sostituzione serve il minuto"];
      if (!e.entra_id) return [`sostituzione al ${m}': manca chi entra`];
      if (!conv.has(e.entra_id)) return [`sostituzione al ${m}': chi entra non è tra i convocati`];
      if (e.entra_id === e.giocatore_id) return [`sostituzione al ${m}': esce ed entra lo stesso giocatore`];
    }
  }
  // chi esce deve essere in campo (titolari = numeri 1-11, poi le sostituzioni in ordine di minuto)
  const campo = new Set([...conv.values()].filter((c) => c.n >= 1 && c.n <= 11).map((c) => c.id)), espulsi = new Set();
  const cron = R.eventi.map((e, i) => ({ ...e, i })).filter((e) => e.minuto != null && ["SOST", "ESP"].includes(e.tipo)).sort((a, b) => a.minuto - b.minuto || a.i - b.i);
  for (const e of cron) {
    if (e.tipo === "ESP") { campo.delete(e.giocatore_id); espulsi.add(e.giocatore_id); continue; }
    if (!campo.has(e.giocatore_id)) return [`sostituzione al ${e.minuto}': ${nome(e.giocatore_id)} non è in campo in quel momento (i titolari sono i numeri 1-11 della formazione)`];
    if (campo.has(e.entra_id)) return [`sostituzione al ${e.minuto}': ${nome(e.entra_id)} è già in campo`];
    if (espulsi.has(e.entra_id)) return [`sostituzione al ${e.minuto}': ${nome(e.entra_id)} è stato espulso`];
    campo.delete(e.giocatore_id); campo.add(e.entra_id);
  }
  return [];
}

let cronoTimer = 0;    // aggiorna il display del cronometro del referto
let invioRef = null;   // invio del referto in attesa (rete assente o accesso scaduto)
async function inviaReferto(R, silenzioso = false) {
  const nome = fileR(R.gara_id);
  const p = { v: 1, tipo: "referto", telefono: S.modello, dispositivo: S.disp, creato: new Date().toISOString(), stagione_id: S.D.stagione.id,
    gara_id: R.gara_id, chiuso: !!R.chiuso, gol_subiti: R.gol_subiti, durata: R.durata_base + (R.recupero || 0),
    durata_base: R.durata_base, recupero: R.recupero || 0, eventi: R.eventi, ...(R.crono ? { crono: R.crono } : {}) };
  try {
    const r = await carica(nome, S.lite.parents[0], chiudiFile(JSON.stringify(p)), S.pend[nome]?.id);
    S.pend[nome] = { id: r.id || S.pend[nome]?.id, p: JSON.parse(JSON.stringify(R)) };
    R.inviato = new Date(); R.daInviare = false; invioRef = null;
    if (R.chiuso) partita.togli(R.gara_id);   // arrivato su Drive: la copia sul telefono non serve più
    else partita.salva(R);                    // (aggiorna il riferimento al file su Drive)
    statoInvio(R);
    return true;
  } catch (e) {
    R.daInviare = true; invioRef = R;
    R.erroreInvio = e instanceof ErroreAccesso ? "accesso" : "rete";
    statoInvio(R);
    if (!silenzioso && !(e instanceof ErroreAccesso)) toast(e.message, true);
    return false;
  }
}
function statoInvio(R) {
  const el = $("refInvio");
  if (!el) return;
  el.innerHTML = R.daInviare
    ? (R.erroreInvio === "accesso" ? `<span class="avviso err">${ico("avviso")}<span>Accesso Google scaduto: il referto è al sicuro sul telefono (anche se chiudi l'app), ma non è ancora su Drive.</span></span><button class="btn verde" id="bRinnova">${ico("sblocca")} Rinnova l'accesso e invia</button>`
      : `<span class="avviso">${ico("orologio")}<span>Nessuna linea: il referto è al sicuro sul telefono (anche se chiudi l'app) e parte da solo quando torna la connessione.</span></span>`)
    : R.inviato ? `<span class="salvato">${ico("nuvola")} Salvato su Drive alle ${pad(R.inviato.getHours())}:${pad(R.inviato.getMinutes())}</span>` : "";
  if ($("bRinnova")) $("bRinnova").onclick = async () => { try { await chiediToken(); await inviaReferto(R); } catch (e) { toast(e.message, true); } };
}
// riprova da solo: al ritorno della linea e ogni 30 secondi
window.addEventListener("online", () => { if (invioRef && S.D && invioRef.erroreInvio !== "accesso") inviaReferto(invioRef, true); });
setInterval(() => { if (invioRef && S.D && navigator.onLine && invioRef.erroreInvio !== "accesso") inviaReferto(invioRef, true); }, 30000);

function apriReferto(G, torna) {
  S.vista = "referto";
  const id = G.id;
  const base = S.pend[fileR(id)]?.p;
  const R = S.ref[id] || (S.ref[id] = base ? JSON.parse(JSON.stringify(base)) : { gara_id: id, chiuso: false, gol_subiti: null, recupero: 0, durata_base: G.durata || S.D.durata_default || 90, eventi: [] });
  if (R.durata_base == null) R.durata_base = G.durata || 90;
  // cronometro ripreso dopo un riavvio dell'app (stato salvato su Drive con il referto): l'ora di partenza non cambia
  if (!R.chiuso && S.partita?.gid !== id && (R.crono && R.crono.fase !== "fine" || R.iniziata)) S.partita = { gid: id, inizio: R.crono?.t1 || R.iniziata };
  const conv = [...(G.convocati || [])].map((c) => ({ ...c, p: persona(c.id) })).filter((c) => c.p)
    .sort((a, b) => (a.n == null) - (b.n == null) || (a.n || 0) - (b.n || 0) || a.p.cognome.localeCompare(b.p.cognome));
  const staff = S.D.persone.filter((p) => p.app === "STAFF");
  const nomeC = (pid) => { const c = conv.find((x) => x.id === pid); const p = c?.p || persona(pid); return p ? `${c?.n != null ? c.n + " " : ""}${p.cognome}` : "?"; };
  const opz = (sel, conStaff = false) => `<option value="">— scegli —</option>` + conv.map((c) => `<option value="${c.id}" ${sel === c.id ? "selected" : ""}>${c.n != null ? c.n + " · " : ""}${esc(c.p.cognome)} ${esc(c.p.nome)}</option>`).join("")
    + (conStaff && staff.length ? `<optgroup label="Staff">${staff.map((p) => `<option value="${p.id}" ${sel === p.id ? "selected" : ""}>${esc(p.cognome)} ${esc(p.nome)}</option>`).join("")}</optgroup>` : "");
  const fatti = () => R.eventi.filter((e) => e.tipo === "GOL" || e.tipo === "AUTOGOL").length;
  // ogni modifica: subito sul telefono (cifrata), poco dopo su Drive
  const salvaPresto = (() => { let t; return () => { partita.salva(R); clearTimeout(t); t = setTimeout(() => inviaReferto(R, true), 800); }; })();

  /* Cronometro (facoltativo): 1° tempo da 0 alla metà della durata (il recupero del 1° tempo non si conta:
     gli eventi restano sul 45'), poi intervallo, 2° tempo dalla metà in avanti fino a Fine partita.
     Si basa sull'ora di partenza, quindi va avanti giusto anche con lo schermo spento o l'app in secondo piano. */
  const meta = () => Math.round(R.durata_base / 2);
  const cronoSec = () => {   // secondi "di gara" mostrati sul display
    const C = R.crono; if (!C) return 0;
    const ora = C.fase === "fine" ? C.stop : Date.now();
    if (C.fase === 1) return (ora - C.t1) / 1000;
    if (C.fase === "int") return meta() * 60;
    return meta() * 60 + ((C.fase === "fine" ? C.stop : ora) - C.t2) / 1000;
  };
  const minutoOra = () => {  // minuto dell'evento, come sul referto del PC (0:00-0:59 = 1')
    const C = R.crono; if (!C || C.fase === "fine") return null;
    if (C.fase === 1) return Math.min(meta(), Math.floor((Date.now() - C.t1) / 60000) + 1);
    if (C.fase === "int") return meta();
    return meta() + Math.floor((Date.now() - C.t2) / 60000) + 1;
  };
  const mmss = (sec) => `${pad(Math.floor(sec / 60))}:${pad(Math.floor(sec % 60))}`;
  const faseTesto = () => ({ 1: "1° tempo", int: "Intervallo", 2: "2° tempo", fine: "Finita" })[R.crono?.fase] || "";
  const fermaCrono = () => {   // Fine partita: il recupero del 2° tempo si prende dal cronometro
    const C = R.crono; if (!C || C.fase === "fine") return;
    if (C.fase === 2) {
      const rec = Math.ceil((Date.now() - C.t2) / 60000) - (R.durata_base - meta());
      if (rec > (R.recupero || 0)) R.recupero = Math.min(20, rec);
    }
    C.stop = Date.now(); C.fase = "fine";
  };
  let usaCrono = !!R.crono;

  const testoEv = (e) => e.tipo === "GOL" ? `Gol <b>${esc(nomeC(e.giocatore_id))}</b>${e.rigore ? " (rigore)" : ""}`
    : e.tipo === "AUTOGOL" ? "Autogol avversario"
    : e.tipo === "SOST" ? `Esce <b>${esc(nomeC(e.giocatore_id))}</b> · entra <b>${esc(nomeC(e.entra_id))}</b>`
    : `${e.tipo === "AMM" ? "Ammonito" : "Espulso"} <b>${esc(nomeC(e.giocatore_id))}</b>`;

  const disegna = () => {
    const noi = S.D.stagione.squadra, loro = G.avversario || "Avversari";
    const sub = R.gol_subiti ?? "–";
    const [sx, dx, gsx, gdx] = G.casa_trasferta === "T" ? [loro, noi, sub, fatti()] : [noi, loro, fatti(), sub];
    const ev = R.eventi.map((e, i) => ({ ...e, i })).sort((a, b) => (a.minuto ?? 999) - (b.minuto ?? 999) || a.i - b.i);
    const inPartita = S.partita?.gid === id;
    app().innerHTML = testata("Referto", `${G.avversario || ""} · ${dataIt(G.data)}`, `<button class="ib" id="bInd" aria-label="Indietro">${ico("indietro")}</button>`) + `
    <section class="pag">
      ${R.chiuso ? `<p class="avviso ok">${ico("fatto")}<span>Referto chiuso con <b>Fine gara</b> e inviato: il PC lo applicherà all'apertura. Finché non lo prende puoi ancora correggerlo.</span></p>`
        : inPartita ? `<p class="avviso">${ico("orologio")}<span><b>Gara in corso</b> dalle ${pad(new Date(S.partita.inizio).getHours())}:${pad(new Date(S.partita.inizio).getMinutes())}: la chiusura automatica è sospesa fino a <b>Fine gara</b>.</span></p>`
        : `<label class="interr crsel"><input type="checkbox" id="cCrono" ${usaCrono ? "checked" : ""}><span class="sw"></span> <b>Cronometro</b><span class="muted small">&nbsp;il minuto degli eventi si prende da solo</span></label>
           <button class="btn verde lg" id="bInizio">${ico("fischietto")} Inizio gara</button><p class="nota">Sospende la chiusura automatica dell'app fino a <b>Fine gara</b>, così con il telefono in tasca non chiede di nuovo accesso e PIN.</p>`}
      ${R.crono && !R.chiuso ? `<div class="card crono f${R.crono.fase}">
          <div class="cr-t"><span class="muted">${faseTesto()}</span><b id="crT">${mmss(cronoSec())}</b>${R.crono.fase === 1 && cronoSec() >= meta() * 60 ? `<span class="small muted">recupero (gli eventi restano al ${meta()}')</span>` : ""}</div>
          ${R.crono.fase === 1 ? `<button class="btn lg arancio" id="bFine1">${ico("fischietto")} Fine primo tempo</button>`
            : R.crono.fase === "int" ? `<button class="btn verde lg" id="bInizio2">${ico("fischietto")} Inizio secondo tempo</button>`
            : R.crono.fase === 2 ? `<button class="btn pri lg" id="bFineP">${ico("fischietto")} Fine partita</button>` : ""}
        </div>` : ""}
      <div class="card risult">
        <div class="sq"><span>${esc(sx)}</span><b>${gsx ?? ""}</b></div>
        <div class="sq"><span>${esc(dx)}</span><b>${gdx ?? ""}</b></div>
        <div class="subiti"><span>Gol subiti</span>
          <span class="step"><button class="ib" data-sub="-1" aria-label="Meno">−</button><b id="vSub">${R.gol_subiti ?? "–"}</b><button class="ib" data-sub="1" aria-label="Più">${ico("piu")}</button></span></div>
        <p class="nota" style="margin:6px 0 0">I gol fatti si contano dai gol e dagli autogol avversari qui sotto.</p>
      </div>
      <div class="card durata">
        <div><span class="muted">Durata regolamentare</span><b>${R.durata_base}'</b></div>
        <div><span class="muted">Recupero 2° tempo</span><span class="step"><button class="ib" data-rec="-1" aria-label="Meno">−</button><b>${R.recupero || 0}'</b><button class="ib" data-rec="1" aria-label="Più">${ico("piu")}</button></span></div>
        <div><span class="muted">Fine gara</span><b>${R.durata_base + (R.recupero || 0)}'</b></div>
      </div>
      <h2 class="sez">${ico("orologio")} Eventi <span class="sp"></span><span class="n">${R.eventi.length}</span></h2>
      <div class="agg">${Object.entries(TIPI_EV).map(([k, [ic, l]]) => `<button class="btn ev-${k}" data-add="${k}">${ico(ic)} ${l.replace(" avversario", " avv.")}</button>`).join("")}</div>
      ${ev.length ? `<div class="lista">${ev.map((e) => `<button class="rev" data-ev="${e.i}"><span class="min">${e.minuto != null ? e.minuto + "'" : "–"}</span>
          <span class="tic ev-${e.tipo}">${ico(TIPI_EV[e.tipo][0])}</span><span class="tx">${testoEv(e)}</span>${ico("succ")}</button>`).join("")}</div>`
        : `<div class="vuoto">Nessun evento: aggiungili con i pulsanti qui sopra.</div>`}
      <div id="refInvio"></div>
    </section>
    <nav class="barra"><button class="btn" id="bSalvaR">${ico("nuvola")} Salva</button><button class="btn pri" id="bFine">${ico("fischietto")} ${R.chiuso ? "Invia di nuovo" : "Fine gara"}</button></nav>`;
    statoInvio(R);
    $("bInd").onclick = torna;
    if ($("cCrono")) $("cCrono").onchange = (e) => { usaCrono = e.target.checked; };
    if ($("bInizio")) $("bInizio").onclick = () => {
      S.partita = { gid: id, inizio: Date.now() };
      R.iniziata = S.partita.inizio;                 // ora reale di inizio
      if (usaCrono) R.crono = { fase: 1, t1: S.partita.inizio };
      salvaPresto();
      toast(usaCrono ? "Gara iniziata: cronometro partito." : "Gara iniziata: chiusura automatica sospesa fino a Fine gara."); disegna();
    };
    if ($("bFine1")) $("bFine1").onclick = () => { R.crono.fase = "int"; R.crono.f1 = Date.now(); salvaPresto(); disegna(); };
    if ($("bInizio2")) $("bInizio2").onclick = () => { R.crono.fase = 2; R.crono.t2 = Date.now(); salvaPresto(); toast(`Secondo tempo: il cronometro riparte dal ${meta()}'.`); disegna(); };
    if ($("bFineP")) $("bFineP").onclick = fine;
    // aggiorna solo il display, senza ridisegnare la pagina (i tocchi non si perdono)
    clearInterval(cronoTimer);
    if (R.crono && R.crono.fase !== "fine" && !R.chiuso) cronoTimer = setInterval(() => {
      const el = $("crT"); if (!el || S.vista !== "referto") return clearInterval(cronoTimer);
      el.textContent = mmss(cronoSec());
    }, 1000);
    app().querySelectorAll("[data-sub]").forEach((b) => (b.onclick = () => { R.gol_subiti = Math.max(0, Math.min(50, (R.gol_subiti ?? 0) + +b.dataset.sub)); salvaPresto(); disegna(); }));
    app().querySelectorAll("[data-rec]").forEach((b) => (b.onclick = () => { R.recupero = Math.max(0, Math.min(20, (R.recupero || 0) + +b.dataset.rec)); salvaPresto(); disegna(); }));
    app().querySelectorAll("[data-add]").forEach((b) => (b.onclick = () => evento({ tipo: b.dataset.add, minuto: minutoOra(), giocatore_id: null, entra_id: null, rigore: 0 }, null)));
    app().querySelectorAll("[data-ev]").forEach((b) => (b.onclick = () => evento({ ...R.eventi[+b.dataset.ev] }, +b.dataset.ev)));
    $("bSalvaR").onclick = async () => { if (await inviaReferto(R)) toast("Referto salvato su Drive (il PC lo applica dopo Fine gara)."); };
    $("bFine").onclick = fine;
  };

  const evento = (e, idx) => {
    const [ic, l] = TIPI_EV[e.tipo];
    const foglio = document.createElement("div");
    foglio.className = "foglio";
    foglio.innerHTML = `<div class="fbox" role="dialog" aria-label="${esc(l)}">
      <h3>${ico(ic)} ${esc(l)}</h3>
      <label class="campo"><span>Minuto${e.tipo === "SOST" ? "" : " (facoltativo)"}${idx == null && R.crono && R.crono.fase !== "fine" && e.minuto != null ? " · dal cronometro, puoi correggerlo" : ""}</span><input type="number" inputmode="numeric" id="eMin" min="0" max="${R.durata_base + (R.recupero || 0) + 30}" value="${e.minuto ?? ""}"></label>
      ${e.tipo === "GOL" ? `<label class="campo"><span>Marcatore</span><select id="eG">${opz(e.giocatore_id)}</select></label>
          <label class="interr"><input type="checkbox" id="eRig" ${e.rigore ? "checked" : ""}><span class="sw"></span> Su rigore</label>` : ""}
      ${e.tipo === "SOST" ? `<label class="campo"><span>Esce</span><select id="eG">${opz(e.giocatore_id)}</select></label>
          <label class="campo"><span>Entra</span><select id="eE">${opz(e.entra_id)}</select></label>` : ""}
      ${e.tipo === "AMM" || e.tipo === "ESP" ? `<label class="campo"><span>${e.tipo === "AMM" ? "Ammonito" : "Espulso"}</span><select id="eG">${opz(e.giocatore_id, true)}</select></label>` : ""}
      <div class="fazioni">${idx != null ? `<button class="btn" id="eDel">${ico("elimina")}</button>` : ""}<span class="sp"></span>
        <button class="btn" id="eNo">Annulla</button><button class="btn pri" id="eOk">${ico("fatto")} OK</button></div></div>`;
    document.body.appendChild(foglio);
    const chiudi = () => foglio.remove();
    foglio.onclick = (ev) => { if (ev.target === foglio) chiudi(); };
    $("eNo").onclick = chiudi;
    if ($("eDel")) $("eDel").onclick = () => { if (!confirm("Eliminare questo evento?")) return; R.eventi.splice(idx, 1); chiudi(); salvaPresto(); disegna(); };
    $("eOk").onclick = () => {
      const m = $("eMin").value === "" ? null : +$("eMin").value;
      const x = { tipo: e.tipo, minuto: m, giocatore_id: $("eG") ? (+$("eG").value || null) : null, entra_id: $("eE") ? (+$("eE").value || null) : null, rigore: $("eRig")?.checked ? 1 : 0 };
      if (e.tipo === "SOST" && m == null) return toast("Per la sostituzione serve il minuto.", true);
      if (e.tipo !== "AUTOGOL" && !x.giocatore_id) return toast("Scegli il giocatore.", true);
      if (e.tipo === "SOST" && (!x.entra_id || x.entra_id === x.giocatore_id)) return toast("Scegli chi entra (diverso da chi esce).", true);
      if (idx != null) R.eventi[idx] = x; else R.eventi.push(x);
      chiudi(); salvaPresto(); disegna();
    };
    if (e.minuto == null) setTimeout(() => $("eMin")?.focus(), 50);
  };

  const fine = async () => {
    if (R.crono && (R.crono.fase === 1 || R.crono.fase === "int") && !confirm(`Il cronometro è ancora ${R.crono.fase === 1 ? "nel primo tempo" : "all'intervallo"}. Chiudere la gara adesso?`)) return;
    if (R.crono && R.crono.fase !== "fine") { fermaCrono(); salvaPresto(); disegna(); }
    if (R.gol_subiti == null) return toast("Indica i gol subiti (anche 0).", true);
    const err = erroriReferto(R, G);
    if (err.length) return toast("Referto: " + err[0] + ".", true);
    const tot = R.durata_base + (R.recupero || 0);
    if (!R.chiuso && !confirm(`Fine gara: ${fatti()} - ${R.gol_subiti}, durata ${tot}'. Inviare il referto al PC?`)) return;
    R.chiuso = true;
    partita.salva(R);                                 // chiuso ma non ancora su Drive: resta al sicuro
    const ok = await inviaReferto(R);
    if (S.partita?.gid === id) S.partita = null;     // torna la chiusura automatica
    toast(ok ? "Referto inviato: il PC lo applicherà all'apertura dell'app." : "Referto chiuso: parte da solo appena possibile.", !ok);
    disegna();
  };
  disegna();
  window.scrollTo(0, 0);
}

/** Accesso Google scaduto (dura un'ora): si rinnova senza perdere quello che c'è in memoria. */
async function riaccedi() {
  toast("L'accesso a Google è scaduto: accedi di nuovo e poi ripeti l'operazione.", true);
  try { await chiediToken(); toast("Accesso rinnovato: ripeti l'operazione."); }
  catch (e) { toast(e.message, true); }
}

/* ============================================================
   DASHBOARD LITE: risultati, classifiche, presenze per mese, giocatori.
   Sola lettura: i totali li calcola il PC (stessi numeri della sua Dashboard).
   ============================================================ */
const MESI_L = ["Gennaio", "Febbraio", "Marzo", "Aprile", "Maggio", "Giugno", "Luglio", "Agosto", "Settembre", "Ottobre", "Novembre", "Dicembre"];
const fmt1 = (x, d = 1) => (Math.round(x * 10 ** d) / 10 ** d).toFixed(d).replace(".", ",");
const esitoG = (g) => !g.ref || g.gf == null || g.gs == null ? null : g.gf > g.gs ? "V" : g.gf < g.gs ? "P" : "N";
let statTab = "gare", statComp = "", classComp = "", statApp = new Set(["ROSA"]);
const APP_F = [["ROSA", "Rosa"], ["FUORI_ROSA", "Fuori rosa"], ["USCITO", "Usciti"]];
const filtroApp = () => `<div class="chips" role="group" aria-label="Chi mostrare">${APP_F.map(([k, l]) => `<button class="chip ${statApp.has(k) ? "on" : ""}" data-fa="${k}" aria-pressed="${statApp.has(k)}">${l}</button>`).join("")}</div>`;

function apriStat(tab = statTab) {
  S.vista = "stat"; statTab = tab;
  const T = S.D.stat, gioAll = T.giocatori.map((x) => ({ ...x, app: x.app || "ROSA", p: x.cognome ? x : persona(x.id) })).filter((x) => x.p);
  const gio = gioAll, scelti = gio.filter((x) => statApp.has(x.app));
  const tabs = [["gare", "palla", "Gare"], ["class", "coppa", "Classifiche"], ["pres", "presenze", "Presenze"], ["gioc", "persone", "Giocatori"]];
  let corpo = "";
  if (tab === "gare") {
    const L = T.gare.filter((g) => !statComp || g.comp === statComp), con = L.filter(esitoG);
    const c = (e) => con.filter((g) => esitoG(g) === e).length;
    corpo = `<div class="card">
        <div class="forma">${con.length ? con.map((g) => `<span class="fq ${esitoG(g)}" title="${esc(dmy(g.data) + " " + (g.avv || ""))}">${esitoG(g)}</span>`).join("") : `<span class="muted">Nessuna gara con il referto</span>`}</div>
        ${con.length ? `<div class="riep" style="margin:10px 0 0"><span><b style="color:var(--ok)">${c("V")}V</b> <b style="color:var(--inf)">${c("N")}N</b> <b style="color:var(--sq)">${c("P")}P</b>
          · gol ${con.reduce((t, g) => t + g.gf, 0)}–${con.reduce((t, g) => t + g.gs, 0)}</span></div>` : ""}</div>
      <div class="chips" role="group" aria-label="Competizione">${[["", "Tutte"], ["CAMP", "Campionato"], ["COPPA", "Coppa"], ["AMI", "Amichevole"]].map(([k, l]) =>
        `<button class="chip ${statComp === k ? "on" : ""}" data-fc="${k}" aria-pressed="${statComp === k}">${l}</button>`).join("")}</div>
      ${!L.length && T.gare.length ? `<div class="vuoto">Nessuna gara di questo tipo.</div>` : ""}
      ${L.length ? `<div class="lista">${L.slice().reverse().map((g) => { const e = esitoG(g); return `<div class="rgara ${g.conta ? "" : "no"}">
        <span class="d"><b>${dmy(g.data)}</b><small>${GG[dataDa(g.data).getDay()]}</small></span>
        <span class="a"><b>${esc(g.avv || "–")}</b><small>${g.ct === "T" ? "trasferta" : g.ct === "C" ? "casa" : ""}${g.ct ? " · " : ""}${esc(COMP[g.comp]?.[1] || "")}${g.conta ? "" : " · non conteggiata"}</small></span>
        ${e ? `<span class="ris ${e}">${g.gf}–${g.gs}</span>` : `<span class="ris">–</span>`}</div>`; }).join("")}</div>` : `<div class="vuoto">Nessuna gara giocata.</div>`}`;
  } else if (tab === "class") {
    // per competizione: titolari, minuti, gol e cartellini delle sole gare di quel tipo (le presenze agli allenamenti restano uguali)
    const PC_ = classComp && T.perComp?.[classComp];
    const gio = PC_ ? gioAll.map((x) => { const v = PC_.g[x.id] || [0, 0, 0, 0, 0]; return { ...x, tit: v[0], min: v[1], gol: v[2], amm: v[3], esp: v[4] }; }) : gioAll;
    const nG = PC_ ? PC_.nG : T.nG;
    const cat = [["Presenze allenamento", (x) => x.pp, (x) => fmt1(x.pp, 0) + "%"], ["Ultimi 9 allenamenti", (x) => x.ult, (x) => x.ult + "%"],
      ["Più titolari", (x) => x.tit, (x) => `${x.tit}/${PC_ ? nG : x.nGp ?? nG}`], ["Minuti giocati", (x) => x.min, (x) => x.min + "'"],
      ["Marcatori", (x) => x.gol, (x) => x.gol], ["Più ammoniti", (x) => x.amm * 10 + x.esp * 30, (x) => `${x.amm}<i class="yc"></i>${x.esp ? ` ${x.esp}<i class="rc"></i>` : ""}`]];
    corpo = (T.perComp ? `<div class="chips" role="group" aria-label="Competizione">${[["", "Tutte"], ["CAMP", "Campionato"], ["COPPA", "Coppa"], ["AMI", "Amichevole"]].map(([k, l]) =>
        `<button class="chip ${classComp === k ? "on" : ""}" data-cc="${k}" aria-pressed="${classComp === k}">${l}</button>`).join("")}</div>` : "") + cat.map(([t, f, v], i) => {
      const L = gio.filter((x) => x.app === "ROSA").sort((a, b) => f(b) - f(a) || a.p.cognome.localeCompare(b.p.cognome)).filter((x) => f(x) > 0);
      return `<div class="card ccl"><h3>${t}</h3>${L.length ? `<div class="ccll">${L.map((x, k) => `<div class="rk ${k >= 5 ? "oltre" : ""}"><span class="n">${k + 1}</span><span class="t"><b>${esc(x.p.cognome)}</b> ${esc(x.p.nome[0] || "")}.</span><b>${v(x)}</b></div>`).join("")}</div>
        ${L.length > 5 ? `<button class="btn tutti" data-tutti="${L.length}" aria-expanded="false">Mostra tutti (${L.length})</button>` : ""}` : `<p class="muted" style="margin:0">— ancora nessuno —</p>`}</div>`;
    }).join("");
  } else if (tab === "pres") {
    const presTot = scelti.reduce((t, x) => t + x.pres, 0), possTot = scelti.reduce((t, x) => t + (x.poss ?? T.nAll), 0);
    const mesi = T.mesi.map((m, i) => { const n = scelti.reduce((t, x) => t + (x.pm[i] || 0), 0); return { ...m, media: m.all ? n / m.all : 0, perc: m.all && scelti.length ? (n / (m.all * scelti.length)) * 100 : 0 }; });
    corpo = filtroApp() + `<div class="card kpi3"><div><b>${T.nAll}</b><small>allenamenti</small></div><div><b>${fmt1(T.nAll ? presTot / T.nAll : 0)}</b><small>media presenti su ${scelti.length}</small></div><div><b>${fmt1(possTot ? (presTot / possTot) * 100 : 0)}%</b><small>presenza</small></div></div>
      ${mesi.length ? `<div class="lista">${mesi.slice().reverse().map((m) => { const [y, mo] = m.m.split("-"); return `<div class="rmese">
        <span class="mn"><b>${MESI_L[mo - 1]}</b><small>${y} · ${m.all} allenament${m.all === 1 ? "o" : "i"}</small></span>
        <span class="mb"><span class="bar"><i style="width:${Math.min(100, m.perc)}%"></i></span><small>${fmt1(m.perc, 0)}%</small></span>
        <span class="mv"><b>${fmt1(m.media)}</b><small>media</small></span></div>`; }).join("")}</div>` : `<div class="vuoto">Nessun allenamento.</div>`}`;
  } else {
    const L = scelti.slice().sort((a, b) => REP_ORD.indexOf(a.p.reparto) - REP_ORD.indexOf(b.p.reparto) || a.p.cognome.localeCompare(b.p.cognome));
    corpo = filtroApp() + (L.length ? `<div class="lista">${L.map((x) => `<button class="riga" data-sg="${x.id}">${badgeRep(x.p, "sm")}
      <span class="nome"><b>${esc(x.p.cognome)}</b> ${esc(x.p.nome)}<small>${esc(x.p.ruolo || "")}${x.app === "FUORI_ROSA" ? " · fuori rosa" + (x.categoria ? " " + esc(x.categoria) : "") : x.app === "USCITO" ? " · uscito" + (x.uscita ? " il " + dataIt(x.uscita) : "") : ""}</small></span>
      <span class="ext"><span class="pct">${fmt1(x.pp, 0)}%</span>${ico("succ")}</span></button>`).join("")}</div>` : `<div class="vuoto">Nessun giocatore con questi filtri.</div>`);
  }
  app().innerHTML = testata("Statistiche", `Stagione ${S.D.stagione.nome} · dati del ${dataIt(S.D.creato)}`, `<button class="ib" id="bInd" aria-label="Indietro">${ico("indietro")}</button>`) + `
    <section class="pag"><div class="tabs"><div class="seg st4">${tabs.map(([k, ic, l]) => `<button data-st="${k}" class="${k === tab ? "on" : ""}">${ico(ic)}<span>${l}</span></button>`).join("")}</div></div>
      ${corpo}<p class="piede">${tab === "class" ? (classComp ? `Giocatori della rosa · gare di ${COMP[classComp][1].toLowerCase()} (le presenze agli allenamenti valgono per tutte)` : "Giocatori della rosa, tutte le competizioni") : tab === "gare" ? "Gare giocate fino all'ultimo aggiornamento del PC" : "Presenze fino all'ultimo aggiornamento del PC"}</p></section>`;
  $("bInd").onclick = vaiHome;
  app().querySelectorAll("[data-st]").forEach((b) => (b.onclick = () => { apriStat(b.dataset.st); window.scrollTo(0, 0); }));
  app().querySelectorAll("[data-tutti]").forEach((b) => (b.onclick = () => {
    const ap = b.previousElementSibling.classList.toggle("aperta");
    b.textContent = ap ? "Chiudi" : `Mostra tutti (${b.dataset.tutti})`;
    b.setAttribute("aria-expanded", ap);
    if (!ap) b.closest(".ccl").scrollIntoView({ block: "nearest" });
  }));
  app().querySelectorAll("[data-cc]").forEach((b) => (b.onclick = () => { classComp = b.dataset.cc; apriStat("class"); }));
  app().querySelectorAll("[data-fc]").forEach((b) => (b.onclick = () => { statComp = b.dataset.fc; apriStat("gare"); }));
  app().querySelectorAll("[data-fa]").forEach((b) => (b.onclick = () => {
    const k = b.dataset.fa;
    if (statApp.has(k)) { if (statApp.size === 1) return toast("Lascia almeno un gruppo acceso.", true); statApp.delete(k); } else statApp.add(k);
    const y = window.scrollY; apriStat(tab); window.scrollTo(0, y);
  }));
  app().querySelectorAll("[data-sg]").forEach((b) => (b.onclick = () => schedaStat(+b.dataset.sg)));
}
const dmy = (iso) => dataIt(iso).slice(0, 5);

function schedaStat(id) {
  S.vista = "stat";
  const T = S.D.stat, x = T.giocatori.find((g) => g.id === id), p = x?.cognome ? x : persona(id);
  if (!x || !p) return apriStat("gioc");
  const tile = (v, l) => `<div class="stile"><b>${v}</b><small>${l}</small></div>`;
  app().innerHTML = testata(`${p.cognome} ${p.nome}`, `${p.ruolo || ""}${p.nascita ? " · " + etaA(p.nascita, isoOggi()) + " anni" : ""}`, `<button class="ib" id="bInd" aria-label="Indietro">${ico("indietro")}</button>`) + `
    <section class="pag">
      <div class="stiles">
        ${tile(fmt1(x.pp, 0) + "%", `presenze (${x.pres}/${x.poss ?? T.nAll})`)}${tile(x.ult + "%", "ultimi 9 allenamenti")}
        ${tile(`${x.conv}/${x.nGp ?? T.nG}`, "convocazioni")}${tile(x.tit, "da titolare")}${tile(x.panc, "in panchina")}
        ${tile(x.min + "'", "minuti giocati")}${tile(x.gol, "gol")}${tile(`${x.amm}<i class="yc"></i> ${x.esp}<i class="rc"></i>`, "ammonizioni · espulsioni")}
      </div>
      <h2 class="sez">${ico("presenze")} Presenze per mese</h2>
      ${T.mesi.length ? `<div class="lista">${T.mesi.slice().reverse().map((m) => { const i = T.mesi.indexOf(m), n = x.pm[i] || 0, pc = m.all ? (n / m.all) * 100 : 0, [y, mo] = m.m.split("-"); return `<div class="rmese">
        <span class="mn"><b>${MESI_L[mo - 1]}</b><small>${y}</small></span>
        <span class="mb"><span class="bar"><i style="width:${pc}%"></i></span><small>${fmt1(pc, 0)}% · squadra ${fmt1(m.perc, 0)}%</small></span>
        <span class="mv"><b>${n}/${m.all}</b><small>presenze</small></span></div>`; }).join("")}</div>` : `<div class="vuoto">Nessun allenamento.</div>`}
    </section>`;
  $("bInd").onclick = () => apriStat("gioc");
  window.scrollTo(0, 0);
}

/* ============================================================
   PRESENZE: calendario e foglio del giorno
   Il telefono anticipa soltanto: fa fede il PC. I giorni che sul PC
   hanno già le presenze non si possono scegliere.
   ============================================================ */
const fileP = (data) => TEL_PREF + "p" + data + ".efm";
function presenzeInAttesa() {
  return Object.values(S.pend).filter((x) => x.p.tipo === "presenze").map((x) => x.p).sort((a, b) => a.data.localeCompare(b.data));
}
const giorniPC = () => new Map((S.D.allenamenti || []).filter((a) => a.n > 0).map((a) => [a.data, a.n]));   // giorni con presenze sul PC
const fileA = (data) => TEL_PREF + "a" + data + ".efm";
/** Allenamenti fissati (data → { ora, attesa }): quelli del PC, con sopra le modifiche del telefono non ancora prese dal PC. */
function allenFissati() {
  const M = new Map((S.D.allenamenti || []).map((a) => [a.data, { ora: a.ora || "", attesa: false, pc: true, n: a.n }]));
  for (const { p } of Object.values(S.pend)) {
    if (p.tipo !== "allenamento") continue;
    if (p.togli) { if (!M.get(p.data)?.n) M.delete(p.data); }
    else M.set(p.data, { ...(M.get(p.data) || { n: 0, pc: false }), ora: p.ora || "", attesa: true });
  }
  return M;
}

let meseCal = null;
/** sposta = { da, sel }: si sta cambiando il giorno di presenze già segnate */
function apriCalendario(sposta = null) {
  S.vista = "calendario";
  if (!meseCal) { const d = new Date(); meseCal = [d.getFullYear(), d.getMonth()]; }
  const pc = giorniPC(), inv = new Map(presenzeInAttesa().map((p) => [p.data, p.presenti.length])), fis = allenFissati();
  const gareG = new Set(gare().map((g) => g.data)), oggi = isoOggi();
  const [y, m] = meseCal;
  const ora = new Date(), ultimoMese = sposta && (y > ora.getFullYear() || (y === ora.getFullYear() && m >= ora.getMonth()));
  const primo = new Date(y, m, 1), giorni = new Date(y, m + 1, 0).getDate();
  const vuoti = (primo.getDay() + 6) % 7;           // settimana da lunedì
  let celle = "";
  for (let i = 0; i < vuoti; i++) celle += `<span></span>`;
  for (let d = 1; d <= giorni; d++) {
    const iso = `${y}-${pad(m + 1)}-${pad(d)}`;
    const fut = iso > oggi, f = fis.get(iso), no = pc.has(iso) || (fut && sposta);
    const cl = [iso === oggi ? "oggi" : "", pc.has(iso) ? "pc" : "", fut ? "fut" : "", f && !pc.has(iso) ? "fis" : "", inv.has(iso) || f?.attesa ? "inv" : "", gareG.has(iso) ? "gara" : "", sposta?.da === iso ? "da" : ""].join(" ");
    const sotto = pc.has(iso) ? `<small>${pc.get(iso)}</small>` : inv.has(iso) ? `<small>${inv.get(iso)}</small>` : f ? `<small class="ora">${esc(f.ora || "fiss.")}</small>` : "";
    celle += `<button class="gc ${cl}" data-d="${iso}" ${no ? 'aria-disabled="true"' : ""} aria-label="${esc(giornoData(iso))}${pc.has(iso) ? ", presenze già sul PC" : f ? ", allenamento fissato" + (f.ora ? " alle " + f.ora : "") : ""}"><b>${d}</b>${sotto}</button>`;
  }
  const nomeMese = primo.toLocaleDateString("it-IT", { month: "long", year: "numeric" });
  app().innerHTML = testata("Presenze", sposta ? `Sposta dal ${dataIt(sposta.da)}: scegli il giorno giusto` : "Scegli il giorno dell'allenamento", `<button class="ib" id="bInd" aria-label="Indietro">${ico("indietro")}</button>`) + `
    <section class="pag">
      <div class="card cal">
        <div class="calh"><button class="ib" id="mPrec" aria-label="Mese precedente">${ico("prec")}</button><b>${esc(nomeMese)}</b><button class="ib" id="mSucc" aria-label="Mese successivo" ${ultimoMese ? "disabled" : ""}>${ico("succ")}</button></div>
        <div class="calg">${["L", "M", "M", "G", "V", "S", "D"].map((x) => `<i>${x}</i>`).join("")}${celle}</div>
      </div>
      <div class="leg">
        <span><i class="l pc"></i>presenze già sul PC (non selezionabile)</span>
        <span><i class="l fis"></i>allenamento fissato (con l'ora)</span>
        <span><i class="l fut"></i>giorni futuri: tocca per fissare l'allenamento</span>
        <span><i class="l inv"></i>inviate dal telefono, in attesa del PC</span>
        <span><i class="l gara"></i>giorno di gara</span>
      </div>
      <button class="btn verde lg" id="bOggi" ${pc.has(oggi) ? "disabled" : ""}>${ico("presenze")} Presenze di oggi</button>
      ${pc.has(oggi) ? `<p class="nota">Le presenze di oggi sono già sul PC: eventuali correzioni si fanno dal PC.</p>` : ""}
      ${sposta ? "" : `<button class="btn lg" id="bProg" style="margin-top:10px">${ico("calendario")} Programma della settimana</button>
      <p class="nota">Immagine con gli allenamenti fissati e la gara della settimana, da condividere su WhatsApp.</p>
      <button class="btn lg" id="bProgPers" style="margin-top:10px">${ico("calendario")} Programma personalizzato</button>
      <p class="nota">Con titolo e periodo a scelta, per esempio "Programma Festività Natalizie".</p>
      <button class="btn lg" id="bFoglio" style="margin-top:10px">${ico("report")} Stampa foglio presenze</button>
      <p class="nota">Il foglio da compilare a mano, come quello del PC: si stampa con una stampante Wi-Fi o si salva in PDF.</p>`}
    </section>`;
  const scegli = (iso) => {
    if (sposta) {
      if (iso === sposta.da) return apriPresenze(iso, { ...sposta, da: iso });
      if (inv.has(iso) && !confirm(`Il ${dataIt(iso)} ha già presenze inviate dal telefono: sostituirle con queste?`)) return;
    }
    apriPresenze(iso, sposta);
  };
  $("bInd").onclick = () => { if (sposta) return apriPresenze(sposta.da, { ...sposta }); meseCal = null; vaiHome(); };
  $("mPrec").onclick = () => { meseCal = m === 0 ? [y - 1, 11] : [y, m - 1]; apriCalendario(); };
  $("mSucc").onclick = () => { if (ultimoMese) return; meseCal = m === 11 ? [y + 1, 0] : [y, m + 1]; apriCalendario(); };
  $("bOggi").onclick = () => scegli(oggi);
  if ($("bFoglio")) $("bFoglio").onclick = stampaFoglioPresenze;
  if ($("bProg")) $("bProg").onclick = () => apriProgramma(lunediDi(isoOggi()));
  if ($("bProgPers")) $("bProgPers").onclick = apriProgrammaPers;
  app().querySelector(".calg").onclick = (e) => {
    const b = e.target.closest("[data-d]");
    if (!b) return;
    if (pc.has(b.dataset.d)) return toast(`Il ${dataIt(b.dataset.d)} ha già le presenze sul PC (${pc.get(b.dataset.d)} presenti): correggile dal PC.`, true);
    if (b.dataset.d > oggi) {
      if (sposta) return toast("Le presenze si segnano solo per oggi o per i giorni passati.", true);
      return foglioAllenamento(b.dataset.d, fis.get(b.dataset.d), () => apriCalendario());
    }
    scegli(b.dataset.d);
  };
}

let garaFR = false;   // gara (convocati e formazione): fuori rosa nascosti all'apertura dell'app
const interFR = (n, cosa = "") => n ? `<label class="interr"><input type="checkbox" id="cGFR" ${garaFR ? "checked" : ""}><span class="sw"></span> Mostra fuori rosa${cosa ? " " + cosa : ""} (${n})</label>` : "";
let presVista = { fr: false, ord: "rep" };   // solo per questa apertura dell'app
/** sposta = { da, sel }: presenze portate da un altro giorno (quelle del giorno "da" si tolgono all'invio) */
function apriPresenze(data, sposta = null) {
  S.vista = "presenze";
  const origine = sposta?.da || data;                       // giorno di cui ci sono (forse) presenze già inviate
  const prima = S.pend[fileP(data)]?.p;
  const inviataOrig = S.pend[fileP(origine)];
  const sel = new Set(sposta ? sposta.sel : prima ? prima.presenti : []);
  let salvata = !!prima && !sposta;
  const giocatori = () => S.D.persone.filter((p) => p.app !== "STAFF" && (presVista.fr || p.app !== "FUORI_ROSA" || sel.has(p.id)))
    .sort((a, b) => presVista.ord === "rep" ? REP_ORD.indexOf(a.reparto) - REP_ORD.indexOf(b.reparto) || (a.cognome + a.nome).localeCompare(b.cognome + b.nome)
      : (a.cognome + a.nome).localeCompare(b.cognome + b.nome));
  const nFR = S.D.persone.filter((p) => p.app === "FUORI_ROSA").length;
  const riga = (p) => {
    const on = sel.has(p.id), st = STATO[p.stato];
    return `<button class="riga ${on ? "on" : ""}" data-p="${p.id}" aria-pressed="${on}">
      <span class="sel">${ico("fatto")}</span>${badgeRep(p, "sm")}
      <span class="nome"><b>${esc(p.cognome)}</b> ${esc(p.nome)}<small>${esc(p.ruolo || "")}${p.app === "FUORI_ROSA" ? " · fuori rosa" : ""}</small></span>
      <span class="ext">${st ? `<span class="bd sm ${st[0]}" title="${esc(p.stato)}">${ico(st[1])}</span>` : ""}</span></button>`;
  };
  const elenco = () => {
    const L = giocatori();
    if (!L.length) return `<div class="vuoto">Nessun giocatore in rosa.</div>`;
    if (presVista.ord === "alfa") return `<div class="lista">${L.map(riga).join("")}</div>`;
    let out = "";
    for (const r of REP_ORD) {
      const g = L.filter((p) => p.reparto === r);
      if (g.length) out += `<div class="rep"><span>${REP[r]}</span><span>${g.filter((p) => sel.has(p.id)).length}/${g.length}</span></div><div class="lista">${g.map(riga).join("")}</div>`;
    }
    return out;
  };
  const conta = () => `<b>${sel.size}</b> presenti su ${giocatori().length}`;
  const disegna = () => {
    app().innerHTML = testata("Presenze", giornoData(data), `<button class="ib" id="bInd" aria-label="Indietro">${ico("indietro")}</button>`,
      `<button class="ib" id="bGiorno" aria-label="Cambia giorno">${ico("calendario")}</button>`) + `
    <section class="pag">
      ${origine !== data ? `<p class="avviso">${ico("calendario")}<span>Giorno cambiato: dal <b>${esc(giornoData(origine))}</b> al <b>${esc(giornoData(data))}</b>. Con <b>Salva e invia</b> ${inviataOrig ? `quelle già inviate per il ${dataIt(origine)} vengono tolte.` : "si inviano per il giorno nuovo."}</span></p>`
        : prima ? `<p class="avviso">${ico("orologio")}<span>Presenze già inviate dal telefono e non ancora prese dal PC: puoi correggerle, cambiare giorno (${ico("calendario")} in alto) o eliminarle.</span></p>` : ""}
      <div class="tabs"><div class="seg">
        <button data-o="rep" class="${presVista.ord === "rep" ? "on" : ""}">${ico("persone")} Per reparto</button>
        <button data-o="alfa" class="${presVista.ord === "alfa" ? "on" : ""}">${ico("alfa")} A-Z</button></div></div>
      <div class="riep"><span id="conta">${conta()}</span><span class="sp"></span>
        <button class="btn" id="bTutti" style="min-height:40px">Tutti</button><button class="btn" id="bNessuno" style="min-height:40px">Nessuno</button></div>
      ${nFR ? `<label class="interr"><input type="checkbox" id="cFR" ${presVista.fr ? "checked" : ""}><span class="sw"></span> Mostra fuori rosa (${nFR})</label>` : ""}
      <div id="elenco">${elenco()}</div>
    </section>
    <nav class="barra">${inviataOrig ? `<button class="btn" id="bElimina" style="flex:0 0 auto">${ico("elimina")} Elimina</button>` : ""}<button class="btn pri lg" id="bInvia">${ico("nuvola")} Salva e invia</button></nav>`;
    $("bInd").onclick = () => { if (!salvata && sel.size && !confirm("Le presenze non sono state inviate. Uscire lo stesso?")) return; apriCalendario(); };
    $("bGiorno").onclick = () => apriCalendario({ da: origine, sel: [...sel] });
    if ($("bElimina")) $("bElimina").onclick = elimina;
    app().querySelectorAll("[data-o]").forEach((b) => (b.onclick = () => { presVista.ord = b.dataset.o; disegna(); }));
    if ($("cFR")) $("cFR").onchange = (e) => { presVista.fr = e.target.checked; disegna(); };
    $("bTutti").onclick = () => { giocatori().forEach((p) => sel.add(p.id)); salvata = false; disegna(); };
    $("bNessuno").onclick = () => { sel.clear(); salvata = false; disegna(); };
    $("elenco").onclick = (e) => {
      const r = e.target.closest("[data-p]");
      if (!r) return;
      const id = +r.dataset.p;
      if (sel.has(id)) sel.delete(id); else sel.add(id);
      salvata = false;
      r.classList.toggle("on", sel.has(id)); r.setAttribute("aria-pressed", sel.has(id));
      $("conta").innerHTML = conta();
      if (presVista.ord === "rep") $("elenco").querySelectorAll(".rep").forEach((h, i) => {
        const lista = h.nextElementSibling, tot = lista.children.length, on = lista.querySelectorAll(".riga.on").length;
        h.lastElementChild.textContent = `${on}/${tot}`;
      });
    };
    $("bInvia").onclick = invia;
  };
  const invia = async () => {
    if (!sel.size && !confirm("Nessun presente selezionato. Inviare lo stesso?")) return;
    const b = $("bInvia");
    b.disabled = true; b.innerHTML = `<span class="giro"></span> Invio…`;
    try {
      const nome = fileP(data);
      const p = { v: 1, tipo: "presenze", telefono: S.modello, dispositivo: S.disp, creato: new Date().toISOString(), stagione_id: S.D.stagione.id, data, presenti: [...sel].sort((a, b) => a - b) };
      const r = await carica(nome, S.lite.parents[0], chiudiFile(JSON.stringify(p)), S.pend[nome]?.id);
      S.pend[nome] = { id: r.id || S.pend[nome]?.id, p };
      salvata = true;
      let extra = "";
      if (origine !== data && inviataOrig) {
        const tolta = await eliminaDaDrive(inviataOrig.id).catch(() => null);
        delete S.pend[fileP(origine)];
        if (tolta === false) extra = ` Attenzione: quelle del ${dataIt(origine)} erano già state prese dal PC, correggile dal PC.`;
        else if (tolta === null) extra = ` Non sono riuscito a togliere quelle del ${dataIt(origine)}: eliminale dal PC.`;
      }
      toast(`Presenze del ${dataIt(data)} inviate (${sel.size}): il PC le prenderà all'apertura dell'app.` + extra, !!extra);
      meseCal = null;
      vaiHome();
    } catch (e) {
      b.disabled = false; b.innerHTML = `${ico("nuvola")} Salva e invia`;
      if (e instanceof ErroreAccesso) return riaccedi();
      toast(e.message, true);
    }
  };
  const elimina = async () => {
    if (!confirm(`Eliminare le presenze del ${dataIt(origine)} inviate dal telefono?`)) return;
    const b = $("bElimina");
    b.disabled = true;
    try {
      const tolta = await eliminaDaDrive(inviataOrig.id);
      delete S.pend[fileP(origine)];
      toast(tolta ? `Presenze del ${dataIt(origine)} eliminate.` : `Il PC aveva già preso le presenze del ${dataIt(origine)}: correggile o eliminale dal PC.`, !tolta);
      meseCal = null;
      vaiHome();
    } catch (e) {
      b.disabled = false;
      if (e instanceof ErroreAccesso) return riaccedi();
      toast(e.message, true);
    }
  };
  disegna();
  window.scrollTo(0, 0);
}

/* ============================================================
   REPORT: "Lista convocati" come nell'app del PC, in immagine
   ============================================================ */
async function report(E, salvata, torna) {
  S.vista = "report";
  app().innerHTML = testata("Report convocati", giornoData(E.data), `<button class="ib" id="bInd" aria-label="Indietro">${ico("indietro")}</button>`) +
    `<section class="pag"><div class="attesa" style="justify-content:center;padding:40px;color:var(--muted)"><span class="giro"></span>Preparo l'immagine…</div></section>`;
  $("bInd").onclick = torna;
  let blob;
  try { blob = await disegnaReport(E); } catch (e) { toast("Non riesco a preparare l'immagine: " + e.message, true); torna(); return; }
  const url = URL.createObjectURL(blob);
  const nome = `Convocati_${E.data}_${(E.avversario || "gara").replace(/[^A-Za-z0-9]+/g, "_")}.png`;
  const file = new File([blob], nome, { type: "image/png" });
  const puoi = !!(navigator.canShare && navigator.canShare({ files: [file] }));
  app().querySelector(".pag").innerHTML = `
    ${salvata ? "" : `<p class="avviso">${ico("avviso")}<span>Questa versione della gara <b>non è ancora salvata</b> su Drive: torna indietro e premi Salva perché arrivi anche al PC.</span></p>`}
    <div class="anteprima"><img src="${url}" alt="Lista convocati"></div>
    <p class="nota">Con <b>Condividi</b> scegli WhatsApp e poi la chat o il gruppo della squadra.</p>`;
  const barra = document.createElement("nav");
  barra.className = "barra";
  barra.innerHTML = `<a class="btn" id="bScarica" href="${url}" download="${esc(nome)}">${ico("scarica")} Scarica</a>
    ${puoi ? `<button class="btn pri" id="bCond">${ico("condividi")} Condividi</button>` : ""}`;
  app().appendChild(barra);
  $("bInd").onclick = () => { URL.revokeObjectURL(url); torna(); };
  if (puoi) $("bCond").onclick = async () => {
    try { await navigator.share({ files: [file], title: "Lista convocati" }); }
    catch (e) { if (e.name !== "AbortError") toast("Condivisione non riuscita: usa Scarica e invia l'immagine da WhatsApp.", true); }
  };
  window.scrollTo(0, 0);
}

/**
 * Foglio presenze da compilare a mano (A4), uguale a "Format presenze" del PC:
 * giocatori della rosa, 10 giorni con P/A, totale e 6 righe libere in fondo.
 * Si usa la stampa del telefono: stampanti Wi-Fi oppure "Salva come PDF".
 */
function stampaFoglioPresenze() {
  const COL = 10, LIBERE = 6;
  const rosa = S.D.persone.filter((p) => p.app === "ROSA").sort((a, b) => (a.cognome + " " + a.nome).localeCompare(b.cognome + " " + b.nome));
  const vuote = (cl = "") => Array.from({ length: COL }, () => `<td colspan="2" class="${cl}"></td>`).join("");
  const pa = Array.from({ length: COL }, () => `<td class="pa p">P</td><td class="pa a">A</td>`).join("");
  const sep = `<tr class="sep"><td colspan="${1 + COL * 2}"></td></tr>`;
  document.getElementById("stampa")?.remove();
  const d = document.createElement("div");
  d.id = "stampa";
  d.innerHTML = `<header>${S.D.logo ? `<img src="${esc(S.D.logo)}" alt="">` : ""}<h1>Presenze allenamento</h1></header>
    <table class="fmt" style="--h:${Math.max(5, Math.min(6.6, 205 / (rosa.length + LIBERE))).toFixed(2)}mm"><colgroup><col style="width:24%">${`<col style="width:3.8%">`.repeat(COL * 2)}</colgroup>
      <tr class="data"><td class="nome">Data</td>${vuote()}</tr>${sep}
      ${rosa.map((p) => `<tr><td class="nome">${esc(p.cognome + " " + p.nome)}</td>${pa}</tr>`).join("")}
      <tr class="tot"><td class="nome">Totale: ${rosa.length}</td>${vuote()}</tr>${sep}
      ${`<tr><td class="nome"></td>${pa}</tr>`.repeat(LIBERE)}
    </table>`;
  document.body.appendChild(d);
  const togli = () => { d.remove(); window.removeEventListener("afterprint", togli); };
  window.addEventListener("afterprint", togli);
  const img = d.querySelector("img");
  const vai = () => { try { window.print(); } catch (e) { togli(); toast("La stampa non è disponibile su questo telefono.", true); } };
  if (img && !img.complete) { img.onload = img.onerror = vai; } else vai();
}

function caricaImg(src) {
  return new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
}

/**
 * Disegna la pagina A4 come stampa.php del PC (tipo "convocati").
 * Misure in millimetri e punti tipografici, convertite a 150 dpi (×1,5 per la nitidezza).
 */
async function disegnaReport(E) {
  const D = S.D, K = 1.5;
  const MM = 150 / 25.4 * K, PT = 150 / 72 * K, PX = 150 / 96 * K;
  const W = Math.round(210 * MM), M = 16 * MM, larg = W - 2 * M;
  const FONT = 'Roboto, "Segoe UI", Arial, sans-serif';
  const conv = (E.convocati || []).map((c) => persona(c.id)).filter(Boolean)
    .sort((a, b) => ((a.cognome + a.nome) < (b.cognome + b.nome) ? -1 : (a.cognome + a.nome) > (b.cognome + b.nome) ? 1 : 0));
  const eta = conv.filter((p) => p.nascita).map((p) => etaA(p.nascita, E.data));
  const etaMedia = eta.length ? (eta.reduce((a, b) => a + b, 0) / eta.length).toFixed(1).replace(".", ",") : "–";
  const comp = COMP[E.competizione]?.[1] || "";
  const casa = { C: "in casa", T: "in trasferta" }[E.casa_trasferta] || "";
  const casaTxt = comp ? comp + (casa ? ", " + casa : "") : casa;
  const logo = D.logo ? await caricaImg(D.logo) : null;
  await document.fonts?.ready;

  const rigaH = (11.5 * PT * 1.35) + 10 * PX + 1;
  const altezzaInfo = 4 * (11 * PT * 1.35) + 3 * 5 * PX;
  const contenuto = M + 22 * MM + 20 * PX + 14 * PX + altezzaInfo + 16 * PX + (9.5 * PT * 1.35 + 8 * PX) + conv.length * rigaH + 26 * PX + 40 * PX + M;
  const H = Math.max(Math.round(297 * MM), Math.ceil(contenuto));

  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const c = cv.getContext("2d");
  c.fillStyle = "#fff"; c.fillRect(0, 0, W, H);
  c.textBaseline = "alphabetic";
  const font = (pt, peso = 400) => (c.font = `${peso} ${pt * PT}px ${FONT}`);
  const testo = (t, x, y, max) => {
    t = String(t ?? "");
    if (max && c.measureText(t).width > max) { while (t.length > 1 && c.measureText(t + "…").width > max) t = t.slice(0, -1); t += "…"; }
    c.fillText(t, x, y); return c.measureText(t).width;
  };
  const spaziato = (t, x, y, sp) => { for (const ch of t) { c.fillText(ch, x, y); x += c.measureText(ch).width + sp; } return x; };

  // intestazione: logo, squadra · stagione, titolo, riga nera
  let y = M;
  const hLogo = 22 * MM;
  let xt = M;
  if (logo) {
    const r = Math.min(hLogo / logo.width, hLogo / logo.height), lw = logo.width * r, lh = logo.height * r;
    c.drawImage(logo, M + (hLogo - lw) / 2, y + (hLogo - lh) / 2, lw, lh);
    xt = M + hLogo + 16 * PX;
  }
  c.fillStyle = "#444"; font(10);
  const blocco = 10 * PT * 1.35 + 2 * PX + 24 * PT * 1.15;
  let yt = y + (hLogo - blocco) / 2 + 10 * PT;
  spaziato(`${D.stagione.squadra} · Stagione ${D.stagione.nome}`.toUpperCase(), xt, yt, 0.5 * PX);
  c.fillStyle = "#111"; font(24, 700);
  yt += 2 * PX + 24 * PT * 1.05;
  spaziato("LISTA CONVOCATI", xt, yt, 0.5 * PX);
  y += hLogo + 10 * PX;
  c.fillRect(M, y, larg, 2 * PX);
  y += 2 * PX + 14 * PX;

  // righe di informazioni
  const lh = 11 * PT * 1.35, il = 34 * MM;
  const riga = (parti) => {
    let x = M;
    y += lh * 0.78;
    for (const [tipo, t] of parti) {
      if (tipo === "l") { font(11); c.fillStyle = "#555"; testo(t, x, y); x += il; }
      else if (tipo === "l2") { font(11); c.fillStyle = "#555"; x += 6 * MM; x += testo(t, x, y) + 2 * MM; }
      else if (tipo === "b") { font(11, 700); c.fillStyle = "#111"; x += testo(t, x, y, M + larg - x); }
      else if (tipo === "n") { font(11); c.fillStyle = "#111"; x += testo(t, x, y, M + larg - x); }
    }
    y += lh * 0.22 + 5 * PX;
  };
  riga([["l", "Data:"], ["b", giornoData(E.data)], ["l2", "Ora Presentazione:"], ["b", E.ora_presentazione || "–"], ["l2", "Ora Inizio Gara:"], ["b", E.ora_inizio || "–"]]);
  riga([["l", "Gara:"], ["b", (E.avversario || "–") + " "], ["n", casaTxt ? `(${casaTxt})` : ""]]);
  riga([["l", "Luogo:"], ["b", E.campo || "–"]]);
  riga([["l", "Totale Convocati:"], ["b", String(conv.length)], ["l2", "Età Media:"], ["b", etaMedia]]);
  y += 16 * PX - 5 * PX;

  // tabella: # | Giocatore | Ruolo | Anno
  const cN = 14 * MM, cR = 48 * MM, cA = 22 * MM, cG = larg - cN - cR - cA;
  const xN = M, xG = M + cN, xR = xG + cG, xA = xR + cR, p6 = 6 * PX;
  font(9.5); c.fillStyle = "#444";
  const thH = 9.5 * PT * 1.35 + 8 * PX;
  const yth = y + 4 * PX + 9.5 * PT;
  const centro = (t, x, w, yy) => c.fillText(t, x + (w - c.measureText(t).width) / 2, yy);
  font(9.5, 700);
  centro("#", xN, cN, yth);
  spaziato("GIOCATORE", xG + p6, yth, 0.4 * PX);
  spaziato("RUOLO", xR + p6, yth, 0.4 * PX);
  const wa = [..."ANNO"].reduce((s, ch) => s + c.measureText(ch).width + 0.4 * PX, 0);
  spaziato("ANNO", xA + (cA - wa) / 2, yth, 0.4 * PX);
  y += thH;
  c.fillStyle = "#111"; c.fillRect(M, y, larg, 1.5 * PX);
  y += 1.5 * PX;
  conv.forEach((p, i) => {
    const yb = y + 5 * PX + 11.5 * PT;
    c.fillStyle = "#111";
    font(11.5, 700); centro(String(i + 1), xN, cN, yb);
    const wc = testo(p.cognome, xG + p6, yb, cG - 2 * p6);
    font(11.5); testo(" " + (p.nome || ""), xG + p6 + wc, yb, Math.max(0, cG - 2 * p6 - wc));
    testo(p.ruolo || "", xR + p6, yb, cR - 2 * p6);
    if (p.nascita) centro(p.nascita.slice(0, 4), xA, cA, yb);
    y += rigaH;
    c.fillStyle = "#ddd"; c.fillRect(M, y - 1 * PX, larg, 1 * PX);
  });

  // firma
  y += 26 * PX;
  const wf = 60 * MM, xf = M + larg - wf;
  c.fillStyle = "#555"; c.fillRect(xf, y, wf, 1 * PX);
  font(10); c.fillStyle = "#444";
  centro("L'allenatore", xf, wf, y + 4 * PX + 10 * PT);

  return new Promise((ok, ko) => cv.toBlob((b) => (b ? ok(b) : ko(new Error("immagine vuota"))), "image/png"));
}

/* ============================================================
   ALLENAMENTI FISSATI dal telefono (data e ora, senza presenze)
   Il PC li prende all'apertura dell'app, come le presenze.
   ============================================================ */
function foglioAllenamento(iso, attuale, fatto) {
  document.getElementById("allFoglio")?.remove();
  const ultime = (S.D.allenamenti || []).filter((a) => a.ora).map((a) => a.ora);
  const proposta = attuale?.ora || ultime[ultime.length - 1] || "";
  const f = document.createElement("div");
  f.id = "allFoglio"; f.className = "impfoglio";
  f.innerHTML = `<div class="impbox" role="dialog" aria-modal="true" aria-labelledby="allTit">
    <span class="impico">${ico("calendario")}</span>
    <h2 id="allTit">${attuale ? "Allenamento fissato" : "Fissa l'allenamento"}</h2>
    <p><b>${esc(giornoData(iso))}</b></p>
    <label class="campo" style="text-align:left"><span>Ora di inizio</span><input type="time" id="allOra" value="${esc(proposta)}"></label>
    ${attuale?.attesa ? `<p class="nota">In attesa del PC: lo prenderà all'apertura dell'app.</p>` : ""}
    <p class="nota">Si vede nel programma della settimana. Le presenze si segnano dal giorno dell'allenamento.</p>
    <div class="impbtn">${attuale ? `<button class="btn" id="allTogli">${ico("elimina")} Togli</button>` : `<button class="btn" id="allNo">Annulla</button>`}
      <button class="btn pri" id="allSi">${ico("nuvola")} ${attuale ? "Salva" : "Fissa"}</button></div>
    ${attuale ? `<button class="btn" id="allNo" style="margin-top:8px;width:100%">Chiudi</button>` : ""}
  </div>`;
  document.body.appendChild(f);
  const chiudi = () => f.remove();
  $("allNo").onclick = chiudi;
  f.onclick = (e) => { if (e.target === f) chiudi(); };
  const invia = async (togli) => {
    const nome = fileA(iso), prima = S.pend[nome];
    const ora = $("allOra").value;
    f.querySelectorAll("button").forEach((b) => (b.disabled = true));
    try {
      if (togli && !attuale.pc && prima) {
        // fissato solo dal telefono e non ancora preso dal PC: basta togliere il file
        const tolto = await eliminaDaDrive(prima.id);
        delete S.pend[nome];
        if (tolto === false) toast("Il PC lo aveva già preso: toglilo dal PC (Presenze).", true);
        else toast(`Allenamento del ${dataIt(iso)} tolto.`);
      } else {
        const p = { v: 1, tipo: "allenamento", telefono: S.modello, dispositivo: S.disp, creato: new Date().toISOString(), stagione_id: S.D.stagione.id, data: iso, ora, togli: !!togli };
        const r = await carica(nome, S.lite.parents[0], chiudiFile(JSON.stringify(p)), prima?.id);
        S.pend[nome] = { id: r.id || prima?.id, p };
        toast(togli ? `Allenamento del ${dataIt(iso)} tolto: il PC lo toglierà all'apertura dell'app.` : `Allenamento fissato: ${giornoData(iso)}${ora ? " alle " + ora : ""}.`);
      }
      chiudi(); fatto();
    } catch (e) {
      f.querySelectorAll("button").forEach((b) => (b.disabled = false));
      if (e instanceof ErroreAccesso) { chiudi(); return riaccedi(); }
      toast(e.message, true);
    }
  };
  $("allSi").onclick = () => invia(false);
  if ($("allTogli")) $("allTogli").onclick = () => { if (confirm(`Togliere l'allenamento di ${giornoData(iso)}?`)) invia(true); };
}

/* ============================================================
   IMMAGINI DA CONDIVIDERE: locandina della gara, programma della settimana
   Disegnate qui sul telefono (niente servizi esterni), stile dell'app.
   ============================================================ */
const MESI_LUNGHI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
const isoDi = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const lunediDi = (iso) => { const d = dataDa(iso); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return isoDi(d); };
const piuGiorni = (iso, n) => { const d = dataDa(iso); d.setDate(d.getDate() + n); return isoDi(d); };
const FC = '"Barlow Condensed", Barlow, sans-serif', FB = 'Barlow, sans-serif';

async function fontPronti() {
  try { await Promise.all([`700 80px ${FC}`, `600 40px ${FC}`, `700 40px ${FB}`, `600 40px ${FB}`, `500 30px ${FB}`].map((f) => document.fonts.load(f))); } catch (e) { /* si usa il carattere di sistema */ }
}

/** Sfondo come la testata dell'app: verde campo, strisce verticali e linee del campo. */
function campoSfondo(c, W, H) {
  c.fillStyle = "#174A2C"; c.fillRect(0, 0, W, H);
  c.fillStyle = "rgba(255,255,255,.05)";
  for (let x = 0; x < W; x += 140) c.fillRect(x, 0, 70, H);
  c.strokeStyle = "rgba(255,255,255,.13)"; c.lineWidth = 4;
  const m = 40, w = W - 2 * m, h = H - 2 * m;
  c.strokeRect(m, m, w, h);
  c.beginPath(); c.moveTo(m, H / 2); c.lineTo(W - m, H / 2); c.stroke();
  c.beginPath(); c.arc(W / 2, H / 2, Math.min(150, W / 7), 0, Math.PI * 2); c.stroke();
  c.beginPath(); c.arc(W / 2, H / 2, 6, 0, Math.PI * 2); c.fillStyle = "rgba(255,255,255,.13)"; c.fill();
  const aw = Math.min(600, w * 0.6), ah = Math.min(220, h * 0.16), pw = aw * 0.47, ph = ah * 0.4;
  c.strokeRect((W - aw) / 2, m, aw, ah); c.strokeRect((W - pw) / 2, m, pw, ph);
  c.strokeRect((W - aw) / 2, H - m - ah, aw, ah); c.strokeRect((W - pw) / 2, H - m - ph, pw, ph);
}

function rettangoloTondo(c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
/** Testo che si rimpicciolisce fino a stare in "max". */
function testoAdatto(c, t, x, y, max, size, peso, fam, allinea = "left") {
  t = String(t ?? "");
  do { c.font = `${peso} ${size}px ${fam}`; if (c.measureText(t).width <= max) break; size -= 2; } while (size > 14);
  c.textAlign = allinea; c.fillText(t, x, y); c.textAlign = "left";
  return size;
}
/** Testo su più righe (al massimo "righe"), va a capo tra le parole. */
function testoACapo(c, t, x, y, max, lh, righe, allinea = "left") {
  const parole = String(t ?? "").split(/\s+/).filter(Boolean), L = [];
  let r = "";
  for (const w of parole) { const prova = r ? r + " " + w : w; if (c.measureText(prova).width <= max || !r) r = prova; else { L.push(r); r = w; } }
  if (r) L.push(r);
  if (L.length > righe) { L.length = righe; let u = L[righe - 1]; while (u.length > 1 && c.measureText(u + "…").width > max) u = u.slice(0, -1); L[righe - 1] = u + "…"; }
  c.textAlign = allinea; L.forEach((l, i) => c.fillText(l, x, y + i * lh)); c.textAlign = "left";
  return L.length;
}
const iniziali = (n) => String(n || "?").replace(/[^A-Za-zÀ-ÿ0-9 ]/g, " ").trim().split(/\s+/).filter((w) => w.length > 1 || /\d/.test(w)).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "?";
/** Logo della squadra (o scudetto con le iniziali) centrato in (cx, cy), lato massimo "lato". */
async function disegnaLogo(c, src, nome, cx, cy, lato, colore) {
  const img = src ? await caricaImg(src) : null;
  if (img) {
    const r = Math.min(lato / img.width, lato / img.height), w = img.width * r, h = img.height * r;
    c.drawImage(img, cx - w / 2, cy - h / 2, w, h); return;
  }
  const w = lato * 0.8, h = lato, x = cx - w / 2, y = cy - h / 2;
  c.beginPath(); c.moveTo(cx, y); c.lineTo(x + w, y + h * 0.13); c.lineTo(x + w, y + h * 0.55);
  c.quadraticCurveTo(x + w, y + h * 0.86, cx, y + h); c.quadraticCurveTo(x, y + h * 0.86, x, y + h * 0.55); c.lineTo(x, y + h * 0.13); c.closePath();
  c.fillStyle = colore; c.fill(); c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 6; c.stroke();
  c.fillStyle = "#fff"; testoAdatto(c, iniziali(nome), cx, cy + lato * 0.13, w * 0.8, Math.round(lato * 0.36), 700, FC, "center");
}
/** Codice QR (libreria qrcode-generator) su sfondo bianco. */
function disegnaQR(c, testo, x, y, lato) {
  const q = qrcode(0, "M"); q.addData(testo); q.make();
  const n = q.getModuleCount(), bordo = Math.round(lato * 0.06), cella = (lato - 2 * bordo) / n;
  c.fillStyle = "#fff"; rettangoloTondo(c, x, y, lato, lato, 14); c.fill();
  c.fillStyle = "#111";
  for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) c.fillRect(x + bordo + k * cella, y + bordo + r * cella, Math.ceil(cella), Math.ceil(cella));
}
const nostraSquadra = () => S.D.stagione.squadra || "Noi";
const aBlob = (cv) => new Promise((ok, ko) => cv.toBlob((b) => (b ? ok(b) : ko(new Error("immagine vuota"))), "image/png"));

/** Locandina della gara (1080×1350): competizione, squadre con i loghi, data, ora di inizio, località con QR della mappa. */
async function disegnaLocandina(E) {
  await fontPronti();
  const W = 1080, H = 1350, cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const c = cv.getContext("2d");
  campoSfondo(c, W, H);
  const giallo = "#F2C230", noi = nostraSquadra(), avv = E.avversario || "Avversario";
  const inCasa = E.casa_trasferta !== "T";
  const sx = inCasa ? { n: noi, l: S.D.logo, col: "#1F6B3A" } : { n: avv, l: sqDi(avv)?.l, col: "#2c5aa0" };
  const dx = inCasa ? { n: avv, l: sqDi(avv)?.l, col: "#2c5aa0" } : { n: noi, l: S.D.logo, col: "#1F6B3A" };
  const comp = COMP[E.competizione]?.[1] || "", note = String(E.note || "").trim();
  // intestazione
  c.fillStyle = giallo; c.font = `600 40px ${FC}`;
  const sopra = (note || comp).toUpperCase();
  if ("letterSpacing" in c) c.letterSpacing = "6px";
  testoAdatto(c, sopra, W / 2, 130, W - 160, 40, 600, FC, "center");
  if ("letterSpacing" in c) c.letterSpacing = "0px";
  c.fillStyle = "rgba(255,255,255,.82)";
  testoAdatto(c, [note ? comp : "", inCasa ? "in casa" : "in trasferta"].filter(Boolean).join(" · "), W / 2, 180, W - 200, 32, 600, FB, "center");
  // squadre
  await disegnaLogo(c, sx.l, sx.n, 270, 420, 250, sx.col);
  await disegnaLogo(c, dx.l, dx.n, 810, 420, 250, dx.col);
  c.fillStyle = "#fff"; c.font = `700 54px ${FC}`;
  testoACapo(c, sx.n.toUpperCase(), 270, 615, 400, 58, 2, "center");
  testoACapo(c, dx.n.toUpperCase(), 810, 615, 400, 58, 2, "center");
  c.fillStyle = giallo; testoAdatto(c, "VS", W / 2, 455, 160, 100, 700, FC, "center");
  // data e ora
  const d = dataDa(E.data);
  c.fillStyle = "#fff";
  testoAdatto(c, `${GIORNI[d.getDay()]} ${d.getDate()} ${MESI_LUNGHI[d.getMonth()]}`.toUpperCase(), W / 2, 830, W - 140, 96, 700, FC, "center");
  if (E.ora_inizio) {
    c.font = `600 50px ${FB}`;
    const a = "Inizio ", b = E.ora_inizio, wa = c.measureText(a).width, wb = c.measureText(b).width, x0 = (W - wa - wb) / 2;
    c.fillStyle = "#fff"; c.fillText(a, x0, 912); c.fillStyle = giallo; c.fillText(b, x0 + wa, 912);
  }
  // località con il QR della mappa
  if (E.campo) {
    const bx = 70, by = 1000, bw = W - 140, bh = 290;
    c.fillStyle = "rgba(255,255,255,.11)"; rettangoloTondo(c, bx, by, bw, bh, 28); c.fill();
    const q = 190;
    disegnaQR(c, linkMaps(E.campo), bx + 30, by + 26, q);
    c.fillStyle = "rgba(255,255,255,.75)"; testoAdatto(c, "Inquadra il codice per la mappa", bx + 30 + q / 2, by + 26 + q + 34, q + 40, 19, 500, FB, "center");
    const tx = bx + 30 + q + 44, tw = bx + bw - 30 - tx;
    c.fillStyle = giallo; if ("letterSpacing" in c) c.letterSpacing = "4px";
    testoAdatto(c, "LOCALITÀ", tx, by + 78, tw, 26, 600, FC);
    if ("letterSpacing" in c) c.letterSpacing = "0px";
    c.fillStyle = "#fff"; c.font = `700 50px ${FC}`;
    let size = 50;
    const righe = () => { c.font = `700 ${size}px ${FC}`; const parole = E.campo.split(/\s+/); let n = 1, r = ""; for (const w of parole) { const p = r ? r + " " + w : w; if (c.measureText(p).width > tw && r) { n++; r = w; } else r = p; } return n; };
    while (righe() > 3 && size > 30) size -= 2;
    testoACapo(c, E.campo.toUpperCase(), tx, by + 78 + size + 14, tw, size * 1.08, 3);
  }
  return aBlob(cv);
}

/** Programma: solo i giorni con allenamento fissato o gara, nel periodo (settimana o personalizzato). */
const eventiSettimana = (lun) => eventiPeriodo(lun, piuGiorni(lun, 6));
function eventiPeriodo(lun, dom) {
  const ev = [];
  for (const [data, a] of allenFissati()) if (data >= lun && data <= dom) ev.push({ tipo: "all", data, ora: a.ora || "" });
  for (const g of gare()) if (g.data >= lun && g.data <= dom) ev.push({ tipo: "gara", data: g.data, ora: g.ora_inizio || "", g });
  return ev.sort((a, b) => (a.data + (a.ora || "99") + a.tipo).localeCompare(b.data + (b.ora || "99") + b.tipo));
}
const periodo = (lun, dom = piuGiorni(lun, 6)) => {
  const a = dataDa(lun), b = dataDa(dom);
  if (lun === dom) return `${GIORNI[a.getDay()].toLowerCase()} ${a.getDate()} ${MESI_LUNGHI[a.getMonth()]}`;
  if (a.getFullYear() !== b.getFullYear()) return `dal ${a.getDate()} ${MESI_LUNGHI[a.getMonth()]} ${a.getFullYear()} al ${b.getDate()} ${MESI_LUNGHI[b.getMonth()]} ${b.getFullYear()}`;
  return a.getMonth() === b.getMonth() ? `dal ${a.getDate()} al ${b.getDate()} ${MESI_LUNGHI[b.getMonth()]}`
    : `dal ${a.getDate()} ${MESI_LUNGHI[a.getMonth()]} al ${b.getDate()} ${MESI_LUNGHI[b.getMonth()]}`;
};

/** Immagine del programma. P = { dal, al, titolo } (senza titolo: "Programma della settimana"). */
async function disegnaProgramma(P) {
  if (typeof P === "string") P = { dal: P, al: piuGiorni(P, 6) };
  await fontPronti();
  const titolo = (P.titolo || "Programma della settimana").toUpperCase();
  const pre = document.createElement("canvas").getContext("2d");
  pre.font = `700 70px ${FC}`;
  const dueRighe = pre.measureText(titolo).width > 940;      // titolo lungo: due righe invece di rimpicciolirlo troppo
  const piuMesi = P.dal.slice(0, 7) !== P.al.slice(0, 7);    // periodo su più mesi: nella data si vede anche il mese
  const ev = eventiPeriodo(P.dal, P.al), W = 1080, top = (S.D.logo ? 420 : 330) + (dueRighe ? 70 : 0), card = 160, gap = 24;
  const H = Math.max(1080, top + ev.length * (card + gap) + 70);
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const c = cv.getContext("2d");
  campoSfondo(c, W, H);
  const giallo = "#F2C230", noi = nostraSquadra();
  let y = 80;
  if (S.D.logo) { await disegnaLogo(c, S.D.logo, noi, W / 2, y + 60, 130, "#1F6B3A"); y += 150; }
  c.fillStyle = "#fff";
  if (dueRighe) { c.font = `700 70px ${FC}`; testoACapo(c, titolo, W / 2, y + 70, W - 140, 72, 2, "center"); y += 70; }
  else testoAdatto(c, titolo, W / 2, y + 70, W - 140, 78, 700, FC, "center");
  c.fillStyle = giallo; testoAdatto(c, periodo(P.dal, P.al), W / 2, y + 128, W - 200, 40, 600, FB, "center");
  c.fillStyle = "rgba(255,255,255,.75)"; testoAdatto(c, `${noi} · Stagione ${S.D.stagione.nome}`, W / 2, y + 176, W - 200, 28, 500, FB, "center");
  y = top;
  const campoCasa = S.D.casa?.campo || "";
  for (const e of ev) {
    const x = 70, w = W - 140, d = dataDa(e.data), gara = e.tipo === "gara";
    c.fillStyle = "#fff"; rettangoloTondo(c, x, y, w, card, 26); c.fill();
    c.save(); rettangoloTondo(c, x, y, w, card, 26); c.clip();
    c.fillStyle = gara ? "#15241A" : giallo; c.fillRect(x, y, 200, card); c.restore();
    c.fillStyle = gara ? giallo : "#1B2A12";
    if ("letterSpacing" in c) c.letterSpacing = "3px";
    testoAdatto(c, (GG[d.getDay()] + (piuMesi ? " " + MESI_LUNGHI[d.getMonth()].slice(0, 3) : "")).toUpperCase(), x + 100, y + 52, 180, 30, 700, FC, "center");
    if ("letterSpacing" in c) c.letterSpacing = "0px";
    testoAdatto(c, String(d.getDate()), x + 100, y + 128, 180, 78, 700, FC, "center");
    const tx = x + 236, tw = w - 266;
    let tit, sotto, daDef = false;
    if (gara) {
      // casa/trasferta, avversario o località non ancora indicati in Partite: "Dettagli da definire"
      const g = e.g, ct = g.casa_trasferta || "", avv = g.avversario || "";
      const campo = g.campo || (ct ? campoAuto(avv, ct) : "");
      daDef = !ct || !avv || !campo;
      tit = `${e.ora ? e.ora + " · " : ""}${(avv ? (ct === "T" ? `${avv} – ${noi}` : `${noi} – ${avv}`) : `${noi} – avversario da definire`).toUpperCase()}`;
      sotto = [COMP[g.competizione]?.[1] || "Gara", ct === "C" ? "in casa" : ct === "T" ? "in trasferta" : "", campo, daDef ? "Dettagli da definire" : ""].filter(Boolean).join(" · ");
    } else {
      tit = `${e.ora ? e.ora + " · " : ""}Allenamento`;
      sotto = campoCasa;
    }
    c.fillStyle = "#13251A"; testoAdatto(c, tit, tx, y + (sotto ? 72 : 96), tw, 48, 700, FC);
    if (sotto) { c.fillStyle = daDef ? "#B4560F" : "#55635A"; testoAdatto(c, sotto, tx, y + 120, tw, 29, daDef ? 600 : 500, FB); }
    y += card + gap;
  }
  return aBlob(cv);
}

/** Schermata con l'anteprima dell'immagine, Scarica e Condividi. "sopra" = HTML in alto (es. scelta della settimana). */
async function schermoImmagine({ titolo, sotto, crea, nome, torna, nota = "", sopra = "", dopo = null }) {
  S.vista = "immagine";
  app().innerHTML = testata(titolo, sotto, `<button class="ib" id="bInd" aria-label="Indietro">${ico("indietro")}</button>`) +
    `<section class="pag">${sopra}<div id="imgBox"><div class="attesa" style="justify-content:center;padding:40px;color:var(--muted)"><span class="giro"></span>Preparo l'immagine…</div></div></section>`;
  $("bInd").onclick = torna;
  if (dopo) dopo();
  let blob;
  try { blob = await crea(); } catch (e) { toast("Non riesco a preparare l'immagine: " + e.message, true); return; }
  if (!blob) { $("imgBox").innerHTML = `<div class="vuoto">${nota}</div>`; return; }
  const url = URL.createObjectURL(blob), file = new File([blob], nome, { type: "image/png" });
  const puoi = !!(navigator.canShare && navigator.canShare({ files: [file] }));
  $("imgBox").innerHTML = `<div class="anteprima"><img src="${url}" alt="${esc(titolo)}"></div>
    <p class="nota">${nota || "Con <b>Condividi</b> scegli WhatsApp e poi la chat o il gruppo della squadra."}</p>`;
  document.querySelector("nav.barra")?.remove();
  const barra = document.createElement("nav");
  barra.className = "barra";
  barra.innerHTML = `<a class="btn" id="bScarica" href="${url}" download="${esc(nome)}">${ico("scarica")} Scarica</a>
    ${puoi ? `<button class="btn pri" id="bCond">${ico("condividi")} Condividi</button>` : ""}`;
  app().appendChild(barra);
  $("bInd").onclick = () => { URL.revokeObjectURL(url); torna(); };
  if (puoi) $("bCond").onclick = async () => {
    try { await navigator.share({ files: [file], title: titolo }); }
    catch (e) { if (e.name !== "AbortError") toast("Condivisione non riuscita: usa Scarica e invia l'immagine da WhatsApp.", true); }
  };
}

function apriLocandina(E, torna) {
  if (!E.data) return toast("Indica prima la data della gara.", true);
  schermoImmagine({
    titolo: "Locandina", sotto: `${giornoData(E.data)} · ${E.avversario || ""}`, torna,
    nome: `Locandina_${E.data}_${(E.avversario || "gara").replace(/[^A-Za-z0-9]+/g, "_")}.png`,
    crea: () => disegnaLocandina(E),
  });
}

function apriProgramma(lun) {
  const ev = eventiSettimana(lun);
  schermoImmagine({
    titolo: "Programma della settimana", sotto: periodo(lun), torna: () => apriCalendario(),
    nome: `Programma_${lun}.png`,
    sopra: `<div class="card settnav"><button class="ib" id="sPrec" aria-label="Settimana precedente">${ico("prec")}</button>
      <b>${esc(periodo(lun))}</b><button class="ib" id="sSucc" aria-label="Settimana successiva">${ico("succ")}</button></div>`,
    nota: ev.length ? "" : "Nessun allenamento fissato e nessuna gara in questa settimana.<br>Per fissare un allenamento tocca il giorno nel calendario delle Presenze.",
    crea: () => (ev.length ? disegnaProgramma(lun) : Promise.resolve(null)),
    dopo: () => { $("sPrec").onclick = () => apriProgramma(piuGiorni(lun, -7)); $("sSucc").onclick = () => apriProgramma(piuGiorni(lun, 7)); },
  });
}

/* ---------- programma personalizzato: titolo e periodo a scelta (es. "Programma Festività Natalizie") ---------- */
const PROG_MAX_GIORNI = 62;
let progPers = null;     // ultimi valori scelti, solo per questa apertura dell'app
function apriProgrammaPers() {
  const oggi = isoOggi();
  progPers ||= { titolo: "", dal: oggi, al: piuGiorni(oggi, 13) };
  S.vista = "progpers";
  app().innerHTML = testata("Programma personalizzato", "titolo e periodo a scelta", `<button class="ib" id="bInd" aria-label="Indietro">${ico("indietro")}</button>`) +
    `<section class="pag"><div class="card">
      <label class="campo"><span>Titolo</span><input id="ppTit" maxlength="60" placeholder="es. Programma Festività Natalizie" value="${esc(progPers.titolo)}"></label>
      <div class="riga2"><label class="campo"><span>Dal</span><input type="date" id="ppDal" value="${esc(progPers.dal)}"></label>
        <label class="campo"><span>Al</span><input type="date" id="ppAl" value="${esc(progPers.al)}"></label></div>
      <p class="nota" id="ppInfo"></p>
      <button class="btn pri lg" id="ppCrea">${ico("immagine")} Crea il programma</button>
      <p class="nota">Come il programma della settimana: solo i giorni con un allenamento fissato o una gara, con la stessa grafica, da condividere su WhatsApp. Per fissare un allenamento tocca il giorno nel calendario delle Presenze.</p>
    </div></section>`;
  const leggi = () => { progPers = { titolo: $("ppTit").value.trim(), dal: $("ppDal").value, al: $("ppAl").value }; };
  const info = () => {
    leggi();
    const { dal, al } = progPers;
    if (!dal || !al) return ($("ppInfo").textContent = "Scegli le due date.");
    if (al < dal) return ($("ppInfo").textContent = "La data finale è prima di quella iniziale.");
    const giorni = Math.round((dataDa(al) - dataDa(dal)) / 864e5) + 1;
    if (giorni > PROG_MAX_GIORNI) return ($("ppInfo").textContent = `Periodo troppo lungo (${giorni} giorni): al massimo ${PROG_MAX_GIORNI}.`);
    const ev = eventiPeriodo(dal, al), na = ev.filter((e) => e.tipo === "all").length, ng = ev.length - na;
    $("ppInfo").innerHTML = `${esc(periodo(dal, al))} · <b>${na}</b> ${na === 1 ? "allenamento" : "allenamenti"} · <b>${ng}</b> ${ng === 1 ? "gara" : "gare"}`;
  };
  ["ppTit", "ppDal", "ppAl"].forEach((k) => ($(k).onchange = info));
  $("ppTit").oninput = leggi;
  info();
  $("bInd").onclick = () => apriCalendario();
  $("ppCrea").onclick = () => {
    leggi();
    const { titolo, dal, al } = progPers;
    if (!titolo) { $("ppTit").focus(); return toast("Scrivi il titolo del programma.", true); }
    if (!dal || !al || al < dal) return toast("Controlla le date: dal … al …", true);
    if (Math.round((dataDa(al) - dataDa(dal)) / 864e5) + 1 > PROG_MAX_GIORNI) return toast(`Al massimo ${PROG_MAX_GIORNI} giorni.`, true);
    const ev = eventiPeriodo(dal, al);
    schermoImmagine({
      titolo, sotto: periodo(dal, al), torna: apriProgrammaPers,
      nome: `${titolo.replace(/[^A-Za-z0-9À-ÿ]+/g, "_").replace(/^_|_$/g, "") || "Programma"}_${dal}.png`,
      nota: ev.length ? "" : "Nessun allenamento fissato e nessuna gara in questo periodo.<br>Per fissare un allenamento tocca il giorno nel calendario delle Presenze.",
      crea: () => (ev.length ? disegnaProgramma({ dal, al, titolo }) : Promise.resolve(null)),
    });
  };
}

/** Link della mappa del campo: si condivide da solo (WhatsApp o altro), senza immagine. */
async function condividiMappa(E) {
  const link = linkMaps(E.campo);
  const testo = `${E.campo}\n${link}`;
  try {
    if (navigator.share) { await navigator.share({ title: "Campo di gioco", text: testo }); return; }
  } catch (e) { if (e.name === "AbortError") return; }
  location.href = "https://wa.me/?text=" + encodeURIComponent(testo);
}

/* ---------- sicurezza: dati richiusi dopo qualche minuto in background ---------- */
let nascostaDal = 0;
document.addEventListener("visibilitychange", () => {
  if (document.hidden) { nascostaDal = Date.now(); return; }
  const inPartita = S.partita && Date.now() - S.partita.inizio < 4 * 3600000;
  if (S.D && !inPartita && nascostaDal && Date.now() - nascostaDal > BLOCCO_MINUTI * 60000) {
    azzera();
    schermataAccesso("Per sicurezza i dati sono stati richiusi: accedi di nuovo.");
  }
});
window.addEventListener("pagehide", () => azzera());

schermataAccesso();
