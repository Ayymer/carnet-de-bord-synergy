// Safe, zero-raw-HTML Markdown-to-DOM renderer for Synergy task sheets.
// Preserves all headings, paragraphs, bold, italic, inline code, bullet/ordered lists, tables, and safe links verbatim.

function appendInline(parent, text) {
  // Unescape markdown backslash escapes like \~
  const clean = text.replace(/\\([~*_`\[\]()#+\-.!])/g, '$1');
  const tokenRe = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[([^\]]+)\]\((https?:\/\/[^\s)]+)\))/g;
  let last = 0;
  let m;
  while ((m = tokenRe.exec(clean)) !== null) {
    if (m.index > last) {
      parent.appendChild(document.createTextNode(clean.slice(last, m.index)));
    }
    const tok = m[0];
    if (tok.startsWith('`')) {
      const code = document.createElement('code');
      code.textContent = tok.slice(1, -1);
      parent.appendChild(code);
    } else if (tok.startsWith('**')) {
      const strong = document.createElement('strong');
      appendInline(strong, tok.slice(2, -2));
      parent.appendChild(strong);
    } else if (tok.startsWith('*')) {
      const em = document.createElement('em');
      appendInline(em, tok.slice(1, -1));
      parent.appendChild(em);
    } else if (m[2] && m[3]) {
      const a = document.createElement('a');
      a.href = m[3];
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.textContent = m[2];
      parent.appendChild(a);
    }
    last = m.index + tok.length;
  }
  if (last < clean.length) {
    parent.appendChild(document.createTextNode(clean.slice(last)));
  }
}

function isTableSeparator(line) {
  return /^\s*\|?(\s*:?-+:?\s*\|)+\s*:?-+:?\s*\|?\s*$/.test(line);
}

function splitTableRow(line) {
  return line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
}

/**
 * Render sanitized Markdown into a DocumentFragment (no innerHTML, no executable HTML).
 */
export function renderMarkdownToFragment(md) {
  const frag = document.createDocumentFragment();
  if (!md || typeof md !== 'string') return frag;

  const lines = md.replace(/\r\n/g, '\n').split('\n');
  let i = 0;

  while (i < lines.length) {
    const raw = lines[i];
    const line = raw.trim();

    if (!line) { i++; continue; }

    // Headings (# .. ####)
    const hm = line.match(/^(#{1,4})\s+(.+)$/);
    if (hm) {
      const level = Math.min(4, hm[1].length + 1); // ### becomes h4 or h3 cleanly inside article
      const tag = hm[1].length === 3 ? 'h3' : `h${Math.min(4, level)}`;
      const h = document.createElement(tag);
      appendInline(h, hm[2].trim());
      frag.appendChild(h);
      i++;
      continue;
    }

    // Markdown table
    if (line.includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const wrap = document.createElement('div');
      wrap.className = 'md-table-wrap';
      const table = document.createElement('table');
      const thead = document.createElement('thead');
      const trH = document.createElement('tr');
      for (const cell of splitTableRow(line)) {
        const th = document.createElement('th');
        appendInline(th, cell);
        trH.appendChild(th);
      }
      thead.appendChild(trH);
      table.appendChild(thead);
      const tbody = document.createElement('tbody');
      i += 2;
      while (i < lines.length && lines[i].trim().includes('|')) {
        const tr = document.createElement('tr');
        for (const cell of splitTableRow(lines[i])) {
          const td = document.createElement('td');
          appendInline(td, cell);
          tr.appendChild(td);
        }
        tbody.appendChild(tr);
        i++;
      }
      table.appendChild(tbody);
      wrap.appendChild(table);
      frag.appendChild(wrap);
      continue;
    }

    // Unordered list (- or *)
    if (/^[-*]\s+/.test(line)) {
      const ul = document.createElement('ul');
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        const li = document.createElement('li');
        appendInline(li, lines[i].replace(/^\s*[-*]\s+/, ''));
        ul.appendChild(li);
        i++;
      }
      frag.appendChild(ul);
      continue;
    }

    // Ordered list (1. 2. ...)
    if (/^\d+\.\s+/.test(line)) {
      const ol = document.createElement('ol');
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        const li = document.createElement('li');
        appendInline(li, lines[i].replace(/^\s*\d+\.\s+/, ''));
        ol.appendChild(li);
        i++;
      }
      frag.appendChild(ol);
      continue;
    }

    // Paragraph (gather contiguous non-empty, non-heading, non-list lines)
    const paraLines = [line];
    i++;
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^#{1,4}\s+/.test(lines[i].trim()) &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    const p = document.createElement('p');
    // Style the opening metadata line distinctly when it starts with **Responsable
    if (frag.childNodes.length === 0 && /^\*\*Responsable/.test(paraLines[0])) {
      p.className = 'sheet-meta-line';
    }
    appendInline(p, paraLines.join(' '));
    frag.appendChild(p);
  }

  return frag;
}
