export const districts = [
  'Arnavutköy', 'Avcılar', 'Bağcılar', 'Bahçelievler', 'Bakırköy', 'Başakşehir',
  'Bayrampaşa', 'Beşiktaş', 'Beylikdüzü', 'Beyoğlu', 'Büyükçekmece', 'Çatalca',
  'Esenler', 'Esenyurt', 'Eyüpsultan', 'Fatih', 'Gaziosmanpaşa', 'Güngören',
  'Kâğıthane', 'Küçükçekmece', 'Sarıyer', 'Silivri', 'Sultangazi', 'Şişli', 'Zeytinburnu'
];

const number = process.env.WHATSAPP_NUMBER || '905822031809';
if (!/^[1-9]\d{7,14}$/.test(number)) throw new Error('WHATSAPP_NUMBER ülke kodu ile yalnızca rakam içermeli.');
const label = '+' + number.replace(/^(90)(\d{3})(\d{3})(\d{2})(\d{2})$/, '$1 $2 $3 $4 $5');
export const whatsapp = { number, label };
