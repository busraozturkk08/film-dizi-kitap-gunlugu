// Günlüğüm sayfasının başında gösterilen sözler.
// Yazarı belli olanlar telif süresi dolmuş eski kaynaklardan ya da atasözlerinden;
// yazarı olmayanlar bu proje için yazıldı.
export const QUOTES = [
  { text: 'İyi bir kitap, en iyi dosttur; bugün de, her zaman da öyle kalır.', author: 'Martin Tupper' },
  { text: 'Kitapsız bir oda, ruhsuz bir beden gibidir.', author: 'Cicero' },
  { text: 'Okumak zihin için neyse, egzersiz de beden için odur.', author: 'Joseph Addison' },
  { text: 'Bir kitap, cepte taşınan bir bahçedir.', author: 'Arap atasözü' },
  { text: 'Bilmemek ayıp değil, öğrenmemek ayıp.', author: 'Türk atasözü' },
  { text: 'Bugün izlediğin film, yarın anlatacağın bir hikâyedir.' },
  { text: 'Her sayfa yeni bir kapı; aç ve içeri gir.' },
  { text: 'Bitirdiğin her eser, sende küçük bir iz bırakır. Not al, unutma.' },
  { text: 'Hatırlamak, bir kez daha yaşamaktır.' },
  { text: 'Bir sezon bitti mi? Kalbindeki karakterleri buraya yaz.' },
]

export function randomQuote(random = Math.random) {
  return QUOTES[Math.floor(random() * QUOTES.length)]
}