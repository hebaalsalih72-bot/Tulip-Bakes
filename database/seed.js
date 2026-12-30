// Başlangıç fiyatları örnektir. İlk kurulumdan sonra yalnızca panelden değiştirilir.
const products = [
  ['Classic Chocolate Chip', 160, 1, 'classic', 1, 'Klasik çikolata parçalı kurabiye. Hafif kıtır kenarların içinde yumuşacık bir orta ve her lokmada eriyen çikolata parçaları.'],
  ['Double Chocolate', 175, 1, 'double', 1, 'Çifte çikolata sevenlere. Yoğun kakaolu hamurun arasında sütlü ve bitter çikolata parçaları bir araya geliyor.'],
  ['White Chocolate', 180, 1, 'white', 0, 'Altın rengi kurabiyenin içinde iri beyaz çikolata parçaları. Sütlü, yumuşak bir tat arayanlar için.'],
  ['Oreo Cookie', 185, 2, 'oreo', 0, 'Kakaolu Oreo bisküvi parçalarının çıtırtısını yumuşak kurabiye hamuru ve beyaz çikolata tamamlıyor.'],
  ['Lotus Cookie', 190, 2, 'lotus', 1, 'Karamelize Lotus bisküvisi, hafif baharatlı kurabiye hamuru ve üzerinde bisküvi kreması. Kahvenin yanına çok yakışıyor.'],
  ['Red Velvet Cookie', 190, 3, 'red-velvet', 0, 'Hafif kakao tadıyla öne çıkan kırmızı kadife kurabiye. Beyaz çikolata parçaları her lokmaya sütlü bir dokunuş katıyor.'],
  ['Kinder Bueno Cookie', 195, 2, 'kinder', 0, 'Fındık kremalı Kinder Bueno gofretinin ince katları ve sütlü çikolata, kalın bir kurabiyenin üzerinde buluşuyor.'],
  ['Peanut Butter Cookie', 195, 4, 'peanut', 0, 'Yer fıstığı ezmesinin yoğun aroması ve kavrulmuş yer fıstığı parçalarıyla yumuşak, hafif tuzlu bir kurabiye.'],
  ['Salted Caramel Cookie', 190, 3, 'caramel', 0, 'İlk ısırıkta ortaya çıkan akışkan karamel dolgusu. Üzerindeki tuz taneleri çikolatanın tatlılığını dengeliyor.'],
  ['Raspberry White Chocolate', 200, 3, 'raspberry', 0, 'Ahududunun hafif ekşiliği ve beyaz çikolatanın kremsi tadı, meyve parçalı kurabiyede bir arada.'],
  ["S'mores Cookie", 195, 3, 'smores', 0, 'Hafifçe kızarmış marshmallow, erimiş çikolata ve kıtır bisküvi parçalarıyla kamp ateşini hatırlatan bir lezzet.'],
  ['Antep Fıstıklı Cookie', 230, 4, 'pistachio', 1, 'İçi Antep fıstığı kremasıyla dolu, üzeri iri fıstık ve çikolata parçalarıyla kaplı, bol dolgulu kurabiye.']
];

export function seed(db) {
  const category = db.prepare('INSERT INTO categories (name) VALUES (?)');
  for (const name of ['Çikolatalılar','Bisküvililer','Özel Tatlar','Fıstıklılar']) category.run(name);
  const product = db.prepare(`INSERT INTO products (name,price,category_id,image,featured,description)
    VALUES (?,?,?,?,?,?)`);
  for (const [name, tl, categoryId, photo, featured, description] of products) {
    product.run(name, tl * 100, categoryId, '/images/' + photo + '.webp', featured, description);
  }
  const gallery = db.prepare('INSERT INTO gallery_images(image,alt) VALUES(?,?)');
  for (const [photo, alt] of [
    ['chocolate','Erimiş çikolata dolgusu'], ['box','Karışık kurabiye kutusu'],
    ['rack','Antep fıstıklı kurabiyeler'], ['raspberry','Ahududu ve beyaz çikolata'],
    ['smores','Kızarmış marshmallow ve çikolata'], ['caramel','Tuzlu karamel dolgusu'],
    ['classic','Bol çikolata parçalı kurabiye'], ['red-velvet','Kırmızı kadife kurabiye'],
    ['pistachio','Antep fıstığı kremalı kurabiye']
  ]) gallery.run('/images/' + photo + '.webp', alt);
}
