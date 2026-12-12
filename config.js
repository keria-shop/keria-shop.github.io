// =====================================================================
//  Keria settings: the only file you need to edit (see GUIDE.md)
// =====================================================================
window.KERIA = {
  WHATSAPP: '995500000000',               // digits only, with 995

  // Firebase console → Project settings → Your apps → Web app → config
  // Leave apiKey empty and the shop still works (WhatsApp only, no accounts/analytics).
  FIREBASE: {
    apiKey: 'AIzaSyBGcOyuudVWXQ8SyAl0unv-oklLGHh0DAQ',
    authDomain: 'keria-4f42c.firebaseapp.com',
    projectId: 'keria-4f42c',
    storageBucket: 'keria-4f42c.firebasestorage.app',
    messagingSenderId: '910364111979',
    appId: '1:910364111979:web:9adb7d3a7fbf849b21ed2e',
    measurementId: 'G-N8LS3650S2'                      // Google Analytics (optional), starts with G-
  },

  META_PIXEL_ID: '',                       // Facebook/Instagram ads (optional), digits

  PRODUCTS: [
    { id: 'ear', imgs: ['img/ear-p1.jpg', 'img/ear.jpg', 'img/hero.jpg'], tag: 'ჰიტი',
      name: 'ყურსათბური ჩაფხუტის ქვეშ', price: 22, note: '2 ცალი — 39 ₾',
      desc: 'თხელი ფლისის ზოლი, რომელიც ყურებს ფარავს და ჩაფხუტის ქვეშ ზედმეტ მოცულობას არ ქმნის. იდეალურია თხილამურისთვის, სნოუბორდისთვის, მოტოციკლისა და კურიერებისთვის.',
      points: ['თხელი, ეტევა ჩაფხუტის ქვეშ', 'ფლისის შიგთავსი, ქარგამძლე', 'ელასტიური, ერთი ზომა', 'ირეცხება'] },
    { id: 'hand', imgs: ['img/hand-p1.jpg', 'img/hand-p2.jpg', 'img/pbank.jpg', 'img/hand.jpg'], tag: 'ახალი',
      name: 'დასატენი ხელის გამათბობელი + პაუერბანკი', price: 49.99, note: '',
      desc: 'ჯიბის ზომის გამათბობელი რამდენიმე სითბოს რეჟიმით. დაიტენება USB-C-ით და საჭიროების შემთხვევაში ტელეფონსაც დატენის — სასარგებლოა შუქის გათიშვისას.',
      points: ['რამდენიმე სითბოს რეჟიმი', 'USB-C დატენვა', 'ტელეფონის დატენვა', 'ჯიბეში ეტევა'] },
    { id: 'cover', imgs: ['img/cover-p1.jpg', 'img/cover.jpg', 'img/clear.jpg'], tag: 'მანქანისთვის',
      name: 'საქარე მინის თოვლის საფარი', price: 45, note: '',
      desc: 'საღამოს გადააფარე, დილით ჩამოხსენი — მინა სუფთაა, ყინულის ფხეკა აღარ გჭირდება. მაგრდება მაგნიტებით და კარებში ჩასამაგრებელი ფრთებით.',
      points: ['აღარ გაფხეკ ყინულს', 'მაგნიტები + კარის ფრთები', 'სარკეების საფარები', 'სედანი და ჯიპი'] },
  ],
  BUNDLE: { id: 'bundle', imgs: ['img/ear-p1.jpg', 'img/hand-p1.jpg', 'img/cover-p1.jpg'], name: 'ზამთრის ნაკრები (3 პროდუქტი)', price: 99,
    desc: 'სამივე პროდუქტი ერთად, 15%-იანი ფასდაკლებით და უფასო მიტანით.', points: ['ყურსათბური', 'ხელის გამათბობელი', 'თოვლის საფარი', 'უფასო მიტანა'] },
  EAR_PAIR_PRICE: 39,
  DELIVERY: { 'თბილისი': 5, 'რუსთავი': 7, 'ბათუმი': 8, 'ქუთაისი': 8, 'სხვა': 10 },
};
