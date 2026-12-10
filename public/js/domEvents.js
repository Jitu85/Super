/**
 * CSP-Strict Delegated DOM Event Dispatcher (Zero eval / Zero unsafe-inline)
 * Routes data-onclick, data-onchange, data-oninput, data-onsubmit, data-onkeydown, and data-onerror
 * without requiring 'unsafe-inline' in Content-Security-Policy script-src.
 */
(function () {
  function splitTopLevel(str, sepChar) {
    const out = [];
    let cur = '';
    let quote = null;
    let depthParen = 0;
    let depthBrace = 0;
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if (quote) {
        cur += ch;
        if (ch === quote && str[i - 1] !== '\\') quote = null;
        continue;
      }
      if (ch === "'" || ch === '"') {
        quote = ch;
        cur += ch;
      } else if (ch === '(') {
        depthParen++;
        cur += ch;
      } else if (ch === ')') {
        depthParen = Math.max(0, depthParen - 1);
        cur += ch;
      } else if (ch === '{') {
        depthBrace++;
        cur += ch;
      } else if (ch === '}') {
        depthBrace = Math.max(0, depthBrace - 1);
        cur += ch;
      } else if (ch === sepChar && depthParen === 0 && depthBrace === 0) {
        if (cur.trim()) out.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
    if (cur.trim()) out.push(cur.trim());
    return out;
  }

  function parseArg(raw, el, event) {
    const s = raw.trim();
    if (!s) return undefined;
    if ((s.startsWith("'") && s.endsWith("'")) || (s.startsWith('"') && s.endsWith('"'))) {
      return s.slice(1, -1);
    }
    if (s === 'true') return true;
    if (s === 'false') return false;
    if (s === 'null') return null;
    if (s === 'event') return event;
    if (s === 'this') return el;
    if (s === 'this.value') return el.value;
    if (s === 'this.checked') return el.checked;
    if (s.startsWith('this.dataset.')) {
      const key = s.slice('this.dataset.'.length);
      return el.dataset ? el.dataset[key] : undefined;
    }
    if (/^-?\d+(\.\d+)?$/.test(s)) return Number(s);
    if (s.startsWith('{') && s.endsWith('}')) {
      const inner = s.slice(1, -1).trim();
      const obj = {};
      if (inner) {
        for (const pair of splitTopLevel(inner, ',')) {
          const colonIdx = pair.indexOf(':');
          if (colonIdx > 0) {
            const k = pair.slice(0, colonIdx).trim().replace(/^['"]|['"]$/g, '');
            const v = parseArg(pair.slice(colonIdx + 1), el, event);
            obj[k] = v;
          }
        }
      }
      return obj;
    }
    return s;
  }

  function runStatement(stmt, el, event) {
    const s = stmt.trim();
    if (!s) return;

    if (s === 'return false') {
      if (event) event.preventDefault();
      return;
    }
    if (s === 'event.stopPropagation()') {
      if (event) event.stopPropagation();
      return;
    }
    if (s === 'this.value = this.value.toLowerCase()') {
      el.value = String(el.value || '').toLowerCase();
      return;
    }

    // Handle Enter-key guard
    const enterMatch = s.match(/^if\s*\(\s*event\.key\s*===\s*['"]Enter['"]\s*\)\s*(.+)$/);
    if (enterMatch) {
      if (event && event.key === 'Enter') {
        runStatement(enterMatch[1], el, event);
      }
      return;
    }

    // Handle dialog close: document.getElementById('id').close()
    const dlgMatch = s.match(/^document\.getElementById\(\s*['"]([^'"]+)['"]\s*\)\.close\(\)$/);
    if (dlgMatch) {
      const dlg = document.getElementById(dlgMatch[1]);
      if (dlg && typeof dlg.close === 'function') dlg.close();
      return;
    }

    // Handle style.display assignments
    if (s === "this.style.display='none'") {
      el.style.display = 'none';
      return;
    }
    const dispMatch = s.match(/^document\.getElementById\(\s*['"]([^'"]+)['"]\s*\)\.style\.display\s*=\s*['"]([^'"]+)['"]$/);
    if (dispMatch) {
      const target = document.getElementById(dispMatch[1]);
      if (target) target.style.display = dispMatch[2];
      return;
    }

    // Handle window.<ns>.<method>(...)
    const callMatch = s.match(/^window\.([A-Za-z0-9_]+)\.([A-Za-z0-9_]+)\(([\s\S]*)\)$/);
    if (callMatch) {
      const ns = window[callMatch[1]];
      const method = callMatch[2];
      const argsRaw = callMatch[3].trim();
      const args = argsRaw ? splitTopLevel(argsRaw, ',').map(a => parseArg(a, el, event)) : [];
      if (ns && typeof ns[method] === 'function') {
        return ns[method].apply(ns, args);
      }
    }
  }

  function dispatchAttr(attrName, el, event) {
    const expr = el.getAttribute(attrName);
    if (!expr) return;
    if (attrName === 'data-onerror' && expr.includes('this.dataset.fallback')) {
      if (el.dataset && el.dataset.fallback && el.src !== el.dataset.fallback) {
        el.src = el.dataset.fallback;
      } else {
        el.style.display = 'none';
      }
      return;
    }
    const stmts = splitTopLevel(expr, ';');
    for (const stmt of stmts) {
      runStatement(stmt, el, event);
    }
  }

  ['click', 'change', 'input', 'submit', 'keydown'].forEach(evtType => {
    const attr = `data-on${evtType}`;
    document.addEventListener(evtType, (event) => {
      const target = event.target && event.target.closest ? event.target.closest(`[${attr}]`) : null;
      if (!target) return;
      if (evtType === 'submit') {
        event.preventDefault();
      }
      dispatchAttr(attr, target, event);
    }, evtType === 'submit');
  });

  // Image error fallback (capture phase since 'error' does not bubble)
  document.addEventListener('error', (event) => {
    const target = event.target;
    if (target && target.getAttribute && target.getAttribute('data-onerror')) {
      dispatchAttr('data-onerror', target, event);
    }
  }, true);
})();
