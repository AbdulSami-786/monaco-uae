// Turns whatever the editor pastes into the sheet into a usable image URL.
// Supports normal URLs, /local-paths and Google Drive share links.
export function resolveImage(value) {
  const v = (value || '').trim();
  if (!v) return '';
  const drive = v.match(/drive\.google\.com\/file\/d\/([^/]+)/) || v.match(/drive\.google\.com\/(?:open|uc)\?(?:[^#]*&)?id=([^&]+)/);
  if (drive) return `https://drive.google.com/thumbnail?id=${drive[1]}&sz=w1600`;
  return v;
}

// Accept a Google Maps iframe snippet or a plain embed URL.
export function resolveMapSrc(value) {
  const v = (value || '').trim();
  if (!v) return '';
  const m = v.match(/src="([^"]+)"/);
  return m ? m[1] : v;
}
