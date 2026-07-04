export const formatPrice = (value) => {
  let v = value.replace(/\D/g, '');
  if (v !== '') {
    v = (Number(v) / 100).toFixed(2);
    v = v.replace('.', ',');
    v = v.replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1.');
  }
  return v;
};

export const formatPhoneNumber = (val) => {
  if (!val) return '';
  let v = val.replace(/\D/g, '').slice(0, 11);
  if (v.length > 2) {
    v = `(${v.slice(0, 2)}) ${v.slice(2, 7)}-${v.slice(7)}`;
  } else if (v.length > 0) {
    v = `(${v}`;
  }
  return v;
};

export const stripHtml = (html) => {
  if (!html) return '';
  return html.replace(/<[^>]*>?/gm, '').trim();
};