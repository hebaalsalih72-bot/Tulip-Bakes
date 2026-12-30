// Menüdeki birim fiyatlar kuruş olarak saklanır. İlk liste yalnızca yönetimde kalır.
const groups = [
  ['Kurabiyeler', [
    ['Classic', 'Sütlü Belçika çikolatası parçalarıyla klasik kurabiye.', 99, 'classic', 130],
    ['Dark Classic', 'Bitter Belçika çikolatası parçalarıyla yoğun bir klasik.', 99, 'dark', 130],
    ['Red Velvet', 'Beyaz Belçika çikolatasıyla kırmızı kadife kurabiye.', 99, 'velvet', 130],
    ['Chocolate Noir', 'Gold Belçika çikolatası parçalarıyla kakaolu kurabiye.', 99, 'noir', 130],
    ['Lotus', 'Hamurunda Lotus bisküvisi, içinde Lotus kreması.', 99, 'lotus', 130]
  ]],
  ['Kurabiye Kutuları', [
    ['5’li Kutu', 'Bir kutuda 5 kurabiye.', 470, 'box5'],
    ['10’lu Kutu', 'Bir kutuda 10 kurabiye.', 990, 'box10'],
    ['15’li Kutu', 'Bir kutuda 15 kurabiye.', 1399, 'box15']
  ]],
  ['Mini Kurabiyeler', [
    ['Mini Kutu', '200 g mini kurabiye ve 1 porsiyon çikolata sosu.', 450, 'mini'],
    ['Büyük Mini Kutu', '400 g mini kurabiye ve 3 porsiyon çikolata sosu.', 850, 'mini-large']
  ]],
  ['Lale ve Kurabiye Buketleri', [
    ['Küçük Buket', '3 lale ve 3 kurabiye.', 550, 'small'],
    ['Orta Buket', '6 lale ve 5 kurabiye.', 840, 'medium'],
    ['Büyük Buket', '8 lale ve 8 kurabiye.', 1399, 'large']
  ]]
];

export function addOriginalMenu(db) {
  db.exec(`ALTER TABLE products ADD COLUMN published INTEGER NOT NULL DEFAULT 1 CHECK (published IN (0,1));
    ALTER TABLE products ADD COLUMN xl_price INTEGER CHECK (xl_price > 0);
    UPDATE products SET published=0;`);
  const category = db.prepare('INSERT INTO categories(name) VALUES (?)');
  const product = db.prepare(`INSERT INTO products (category_id,name,description,price,image,xl_price,featured)
    VALUES (?,?,?,?,?,?,?)`);
  for (const [title, list] of groups) {
    const group = category.run(title).lastInsertRowid;
    for (const [name, description, tl, photo, xl] of list) {
      const featured = ['classic','velvet','noir','lotus'].includes(photo);
      product.run(group, name, description, tl * 100, '/images/menu/' + photo + '.webp', xl ? xl * 100 : null, Number(featured));
    }
  }
  db.exec('PRAGMA user_version = 2');
}
