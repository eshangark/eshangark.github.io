// Store only the illustrated part of each destination's latest postcard.
function keepPrint(place, card) {
  const photo=document.createElement('canvas');
  photo.width=860;
  photo.height=490;
  photo.getContext('2d').drawImage(card,40,40,1720,980,0,0,860,490);
  try {
    localStorage.setItem('camp-print-'+place,photo.toDataURL('image/jpeg',.9));
  } catch { /* Postcards still work when storage is unavailable. */ }
}
