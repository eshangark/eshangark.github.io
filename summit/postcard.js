// One full-bleed 6 × 4 inch page. The link covers only the artist credit.
function postcardPDF(card, site) {
  const jpeg = Uint8Array.from(atob(card.toDataURL('image/jpeg', .97).split(',')[1]), ch=>ch.charCodeAt(0));
  const chunks = [], offsets = [];
  let size = 0;
  function append(data) {
    const bytes = typeof data === 'string' ? new TextEncoder().encode(data) : data;
    chunks.push(bytes);
    size += bytes.length;
  }
  function object(body, stream) {
    offsets.push(size);
    append(offsets.length+' 0 obj\n<< '+body);
    if (stream) {
      append(' /Length '+stream.length+' >>\nstream\n');
      append(stream);
      append('\nendstream');
    } else append(' >>');
    append('\nendobj\n');
  }
  append('%PDF-1.4\n');
  object('/Type /Catalog /Pages 2 0 R');
  object('/Type /Pages /Kids [3 0 R] /Count 1');
  object('/Type /Page /Parent 2 0 R /MediaBox [0 0 432 288] /Resources << /XObject << /Photo 4 0 R >> >> /Contents 5 0 R /Annots [6 0 R]');
  object('/Type /XObject /Subtype /Image /Width 1800 /Height 1200 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode',jpeg);
  object('', 'q 432 0 0 288 0 0 cm /Photo Do Q');
  object('/Type /Annot /Subtype /Link /Rect [313 6 423 37] /Border [0 0 0] /A << /S /URI /URI ('+site+') >>');
  const xref = size, count = offsets.length+1;
  append('xref\n0 '+count+'\n0000000000 65535 f \n');
  for(const offset of offsets) append(String(offset).padStart(10,'0')+' 00000 n \n');
  append('trailer\n<< /Size '+count+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
  return new Blob(chunks,{type:'application/pdf'});
}
