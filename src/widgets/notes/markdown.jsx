import React from 'react';

// Minimal Markdown subset: **bold**, *italic*, `code`, line breaks.
// Returns an array of React nodes — no HTML injection possible.
function renderInline(text, keyPrefix) {
  const nodes = [];
  const re = /(\*\*([^*]+)\*\*)|(\*([^*]+)\*)|(`([^`]+)`)/g;
  let last = 0;
  let m;
  let i = 0;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) nodes.push(text.slice(last, m.index));
    if (m[2] !== undefined) nodes.push(<strong key={`${keyPrefix}-b${i}`}>{m[2]}</strong>);
    else if (m[4] !== undefined) nodes.push(<em key={`${keyPrefix}-i${i}`}>{m[4]}</em>);
    else if (m[6] !== undefined) nodes.push(<code key={`${keyPrefix}-c${i}`}>{m[6]}</code>);
    last = re.lastIndex;
    i++;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

export function renderMarkdown(text) {
  return String(text ?? '')
    .split('\n')
    .map((line, i) => (
      <React.Fragment key={i}>
        {i > 0 && <br />}
        {renderInline(line, `l${i}`)}
      </React.Fragment>
    ));
}
