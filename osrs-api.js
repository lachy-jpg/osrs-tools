/* Talks straight to RuneProfile and WiseOldMan from the visitor's own browser. No server, no keys, nothing kept here. */
(function () {
  var RP = 'https://api.runeprofile.com/v1/accounts/', WOM = 'https://api.wiseoldman.net/v2/players/', KEY = 'osrs-name';
  function fail(plain) { var e = new Error(plain); e.plain = plain; return e; }
  async function ask(url, site, opt) {
    var ctl = new AbortController(), t = setTimeout(function () { ctl.abort(); }, 30000), r, d = null;
    try {
      r = await fetch(url, Object.assign({ signal: ctl.signal }, opt || {}));
      try { d = await r.json(); } catch (e) { if (e && e.name === 'AbortError') throw e; }
    } catch (e) {
      throw fail(e && e.name === 'AbortError' ? site + ' took too long to answer. Try again. Nothing was changed.' : 'Couldn’t reach ' + site + '. Check your connection, or try again later. Nothing was changed.');
    } finally { clearTimeout(t); }
    if (r.status === 429) throw fail(site + ' is getting too many requests. Try again in a minute. Nothing was changed.');
    return { ok: r.ok, status: r.status, data: d };
  }
  function check(r, site) { if (!r.ok || !r.data) throw fail(site + ' had a problem (' + r.status + '). Try again later. Nothing was changed.'); return r.data; }
  window.OSRS = {
    /* the whole collection log: {tabs:[{pages:[{name,obtained,total,items:[{name,quantity}]}]}]} */
    log: async function (name) {
      var r = await ask(RP + encodeURIComponent(name) + '/collection-log', 'RuneProfile');
      if (r.status === 404) throw fail('RuneProfile has nothing for “' + name + '”. Get the RuneProfile plugin in RuneLite, upload your profile, then sync again.');
      return check(r, 'RuneProfile');
    },
    /* when that log was last uploaded, or null if it can't be read */
    uploaded: async function (name) { try { var r = await ask(RP + encodeURIComponent(name), 'RuneProfile'); return r.ok && r.data && r.data.updatedAt || null; } catch (e) { return null; } },
    /* boss kill counts. WiseOldMan re-reads the official hiscores first, because the hiscores don't let web pages read them directly */
    kills: async function (name) {
      var u = WOM + encodeURIComponent(name), r = null;
      try { r = await ask(u, 'WiseOldMan', { method: 'POST' }); } catch (e) {}
      if (!r || !r.ok || !r.data || !r.data.latestSnapshot) r = await ask(u, 'WiseOldMan');
      if (r.status === 404 || r.status === 400) throw fail('The hiscores have nothing for “' + name + '”. Check the spelling. Nothing was changed.');
      var d = check(r, 'WiseOldMan'), s = d.latestSnapshot, b = s && s.data && s.data.bosses;
      if (!b) throw fail('WiseOldMan has no kill counts for “' + name + '” yet. Try again in a minute. Nothing was changed.');
      return { bosses: b, at: d.updatedAt || null };
    },
    /* the name is shared between the pages on this site, in this browser only */
    name: function (n) { try { if (n === undefined) return localStorage.getItem(KEY) || ''; localStorage.setItem(KEY, n); } catch (e) { return ''; } }
  };
})();
