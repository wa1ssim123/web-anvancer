// Shared display-only normalization for announcement titles, identical to the
// cleanTitle used by the public listings (live-data.js): collapses whitespace,
// fixes spacing around commas, drops stray trailing commas, capitalizes the
// first letter and corrects a small set of known misspellings seen in
// production data ("reuneur ,debarasseur", "serveur ,commis ,",
// "femme de menage"). The source records must still be corrected in the data;
// this only protects the display. Unlike live-data.js, the result is NOT
// HTML-escaped: callers keep their own escaping (esc() or textContent).
const TITLE_WORD_FIXES={'reuneur':'Runner','menage':'ménage','debarasseur':'débarasseur','debarasseuse':'débarasseuse'};
export function cleanTitle(raw){
  let t=String(raw??'').replace(/\s+/g,' ').trim().replace(/\s*,\s*/g,', ').replace(/[\s,;]+$/,'').trim();
  if(!t)return 'Offre HORENOVA';
  t=t.split(' ').map(w=>{
    const m=w.match(/^(.*?)([^\p{L}-]*)$/u);
    const core=m?m[1]:w,tail=m?m[2]:'';
    const fix=TITLE_WORD_FIXES[core.toLowerCase()];
    return (fix||core)+tail;
  }).join(' ');
  return t.charAt(0).toUpperCase()+t.slice(1);
}
