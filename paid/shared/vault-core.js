/* FreeZone vault core v2 — envelope encryption for the paid apps.
   Pure functions, no DOM. AES-256-GCM data key, wrapped by PBKDF2-SHA256 keys
   derived from the passcode and (optionally) the recovery code.
   Works in browsers and in Node >= 18 (globalThis.crypto). */
(function (root) {
  'use strict';
  var C = (root.crypto || (typeof crypto !== 'undefined' ? crypto : null));
  if (!C || !C.subtle) throw new Error('WebCrypto unavailable');
  var subtle = C.subtle;
  var ITER = 310000;
  var AAD = 'freezone-vault-v2';
  var ALPHA = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'; // Crockford: no I L O U

  function te(s) { return new TextEncoder().encode(s); }
  function td(b) { return new TextDecoder().decode(b); }

  function b64(buf) {
    var b = new Uint8Array(buf), s = '';
    for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
    return root.btoa ? root.btoa(s) : Buffer.from(b).toString('base64');
  }
  function unb64(str) {
    if (root.atob) { var s = root.atob(str); var b = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; }
    return new Uint8Array(Buffer.from(str, 'base64'));
  }
  function rnd(n) { var b = new Uint8Array(n); C.getRandomValues(b); return b; }

  function normPass(p) { return String(p == null ? '' : p).normalize('NFKC'); }
  function normCode(s) {
    return String(s == null ? '' : s).toUpperCase().replace(/[^0-9A-Z]/g, '')
      .replace(/O/g, '0').replace(/[IL]/g, '1').replace(/U/g, 'V');
  }
  function groupCode(code) {
    var c = normCode(code), out = [];
    for (var i = 0; i < c.length; i += 4) out.push(c.slice(i, i + 4));
    return out.join('-');
  }
  function newRecoveryCode() {
    var raw = rnd(15), bits = 0, acc = 0, s = ''; // 15 bytes = 120 bits = 24 x 5-bit chars
    for (var i = 0; i < raw.length; i++) {
      acc = (acc << 8) | raw[i]; bits += 8;
      while (bits >= 5) { s += ALPHA[(acc >>> (bits - 5)) & 31]; bits -= 5; }
    }
    return groupCode(s.slice(0, 24));
  }

  function derive(pass, saltB64, iters) {
    return subtle.importKey('raw', te(normPass(pass)), 'PBKDF2', false, ['deriveKey'])
      .then(function (base) {
        return subtle.deriveKey({ name: 'PBKDF2', salt: unb64(saltB64), iterations: iters || ITER, hash: 'SHA-256' },
          base, { name: 'AES-GCM', length: 256 }, false, ['wrapKey', 'unwrapKey', 'encrypt', 'decrypt']);
      });
  }

  function newDek() {
    return subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
  }
  // wrapKey needs the iv we used; do it explicitly so we can store the iv
  function wrap(dek, kek, tag) {
    var iv = rnd(12);
    return subtle.wrapKey('raw', dek, kek, { name: 'AES-GCM', iv: iv, additionalData: te(AAD + ':' + tag) })
      .then(function (ct) { return { iv: b64(iv), ct: b64(ct) }; });
  }
  function unwrap(wrapped, kek, tag) {
    return subtle.unwrapKey('raw', unb64(wrapped.ct), kek,
      { name: 'AES-GCM', iv: unb64(wrapped.iv), additionalData: te(AAD + ':' + tag) },
      { name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
  }
  function seal(dek, text) {
    var iv = rnd(12);
    return subtle.encrypt({ name: 'AES-GCM', iv: iv, additionalData: te(AAD + ':data') }, dek, te(text))
      .then(function (ct) { return { iv: b64(iv), ct: b64(ct) }; });
  }
  function open(dek, box) {
    return subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.iv), additionalData: te(AAD + ':data') }, dek, unb64(box.ct))
      .then(function (buf) { return td(buf); });
  }
  function sha256(text) {
    return subtle.digest('SHA-256', te(text)).then(function (d) {
      return Array.prototype.map.call(new Uint8Array(d), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
    });
  }

  /* vault = {
       format:'fz-vault', v:2, app:'pos', created:'ISO', updated:'ISO',
       iter:310000,
       pin:{salt, wrap:{iv,ct}},            // key from passcode
       rec:{salt, wrap:{iv,ct}} | null,     // key from recovery code
       data:{iv,ct},                        // DEK-encrypted JSON text
       hint:''                              // optional non-secret passcode hint
     } */

  function create(opts) {
    var app = opts.app, pass = opts.pass, text = opts.text || '{}', rec = opts.recoveryCode || null;
    var v = { format: 'fz-vault', v: 2, app: app, created: new Date().toISOString(), updated: new Date().toISOString(), iter: opts.iter || ITER, hint: opts.hint || '' };
    var dek;
    return newDek().then(function (k) {
      dek = k;
      return seal(dek, text);
    }).then(function (box) {
      v.data = box;
      var salt = b64(rnd(16)); v.pin = { salt: salt };
      return derive(pass, salt, v.iter).then(function (kek) {
        return wrap(dek, kek, 'pin').then(function (w) { v.pin.wrap = w; });
      });
    }).then(function () {
      if (!rec) return null;
      var rs = b64(rnd(16)); v.rec = { salt: rs };
      return derive(normCode(rec), rs, v.iter).then(function (kek) {
        return wrap(dek, kek, 'rec').then(function (w) { v.rec.wrap = w; });
      });
    }).then(function () {
      return sha256(v.data.ct).then(function (h) { v.sum = h; return { vault: v, dek: dek }; });
    });
  }

  function openPin(v, pass) {
    if (!v || !v.pin || !v.pin.wrap) return Promise.reject(new Error('no-pin'));
    return derive(pass, v.pin.salt, v.iter).then(function (kek) {
      return unwrap(v.pin.wrap, kek, 'pin');
    }).then(function (dek) {
      return open(dek, v.data).then(function (text) { return { dek: dek, text: text }; });
    });
  }
  function openRec(v, code) {
    if (!v || !v.rec || !v.rec.wrap) return Promise.reject(new Error('no-recovery'));
    return derive(normCode(code), v.rec.salt, v.iter).then(function (kek) {
      return unwrap(v.rec.wrap, kek, 'rec');
    }).then(function (dek) {
      return open(dek, v.data).then(function (text) { return { dek: dek, text: text }; });
    });
  }

  /* re-wrap the same data key under a new passcode (data stays as it is) */
  function setPin(v, dek, pass, hint) {
    var salt = b64(rnd(16));
    return derive(pass, salt, v.iter).then(function (kek) {
      return wrap(dek, kek, 'pin').then(function (w) {
        var n = JSON.parse(JSON.stringify(v));
        n.pin = { salt: salt, wrap: w };
        if (hint !== undefined) n.hint = hint || '';
        n.updated = new Date().toISOString();
        return n;
      });
    });
  }
  function setRec(v, dek, code) {
    var salt = b64(rnd(16));
    return derive(normCode(code), salt, v.iter).then(function (kek) {
      return wrap(dek, kek, 'rec').then(function (w) {
        var n = JSON.parse(JSON.stringify(v));
        n.rec = { salt: salt, wrap: w };
        n.updated = new Date().toISOString();
        return n;
      });
    });
  }
  function clearRec(v) {
    var n = JSON.parse(JSON.stringify(v)); n.rec = null; n.updated = new Date().toISOString(); return n;
  }
  function reseal(v, dek, text) {
    return seal(dek, text).then(function (box) {
      return sha256(box.ct).then(function (h) {
        var n = JSON.parse(JSON.stringify(v));
        n.data = box; n.sum = h; n.updated = new Date().toISOString();
        return n;
      });
    });
  }

  function pack(v) { return JSON.stringify(v); }
  function unpack(str) {
    var v = JSON.parse(str);
    if (!v || v.format !== 'fz-vault' || v.v !== 2 || !v.pin || !v.data) throw new Error('bad-vault');
    return v;
  }

  var api = {
    ITER: ITER, b64: b64, unb64: unb64, sha256: sha256,
    normCode: normCode, groupCode: groupCode, newRecoveryCode: newRecoveryCode,
    create: create, openPin: openPin, openRec: openRec,
    setPin: setPin, setRec: setRec, clearRec: clearRec, reseal: reseal,
    seal: seal, open: open, newDek: newDek,
    pack: pack, unpack: unpack
  };
  root.VaultCore = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
