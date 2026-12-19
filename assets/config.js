/* Shared configuration and helpers for minar-apps/contact-card */
window.CONTACT_CARD_CONFIG = {
  CARD_URL: 'https://minar-apps.github.io/contact-card/',
  ANSWERS_BASE: 'answers/',
  SHEET_ID: '1hv6ycHzpriEvQxcd7UPPw-wdTfcJWxU3Kn7zCs2sghI',
  FORM_ACTION: 'https://docs.google.com/forms/d/e/1FAIpQLSe51kJ2m7WhxVYEKwKi8EP0qUBgph79u2FObY2Yw3UYsepWsA/formResponse',
  TIMEZONE: 'America/Toronto',
  WEATHER_URL: 'https://api.open-meteo.com/v1/forecast?latitude=43.8563&longitude=-79.5085&current=temperature_2m,weather_code,is_day&timezone=America%2FToronto',
  escHtml: function (t) {
    return String(t == null ? '' : t)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  },
  slugify: function (t) {
    return String(t || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80);
  },
  fetchWithTimeout: function (url, options, timeoutMs) {
    var ms = timeoutMs || 8000;
    var opts = Object.assign({}, options || {});
    if (typeof AbortController !== 'undefined' && !opts.signal) {
      var controller = new AbortController();
      var timer = setTimeout(function () { controller.abort(); }, ms);
      opts.signal = controller.signal;
      return fetch(url, opts).then(function (res) {
        clearTimeout(timer);
        if (opts.mode !== 'no-cors' && !res.ok) {
          throw new Error('HTTP ' + res.status);
        }
        return res;
      }, function (err) {
        clearTimeout(timer);
        throw err;
      });
    }
    return fetch(url, opts).then(function (res) {
      if (opts.mode !== 'no-cors' && !res.ok) {
        throw new Error('HTTP ' + res.status);
      }
      return res;
    });
  },
  parseGvizRows: function (text) {
    var start = text.indexOf('{');
    var end = text.lastIndexOf('}');
    if (start === -1 || end === -1 || end <= start) return [];
    var json = JSON.parse(text.substring(start, end + 1));
    var rows = (json.table && json.table.rows) || [];
    return rows.map(function (row) {
      return (row.c || []).map(function (cell, idx) {
        if (!cell) return '';
        /* Prefer formatted string for the Date column (index 1) so gviz Date(...) objects render cleanly */
        if (idx === 1 && cell.f != null && String(cell.f).trim()) return String(cell.f);
        return cell.v != null ? String(cell.v) : '';
      });
    });
  },
  getVaughanToday: function () {
    var tz = this.TIMEZONE;
    var now = new Date();
    try {
      var parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: tz,
        weekday: 'long',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }).formatToParts(now);
      var map = {};
      for (var i = 0; i < parts.length; i++) map[parts[i].type] = parts[i].value;
      return {
        weekday: map.weekday || '',
        iso: (map.year && map.month && map.day) ? (map.year + '-' + map.month + '-' + map.day) : ''
      };
    } catch (e) {
      var days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      return {
        weekday: days[now.getDay()],
        iso: now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0')
      };
    }
  }
};
