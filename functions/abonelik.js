const crypto = require('node:crypto');

const PAKET_ADI = 'com.cebimdekidukkan.app';
const URUNLER = ['pro_aylik', 'pro_yillik'];
// İptal edilen abonelik, ödenmiş sürenin sonuna kadar geçerlidir.
const GECERLI = ['SUBSCRIPTION_STATE_ACTIVE', 'SUBSCRIPTION_STATE_IN_GRACE_PERIOD', 'SUBSCRIPTION_STATE_CANCELED'];

class DogrulamaHatasi extends Error {
  constructor(kod, mesaj) { super(mesaj); this.kod = kod; }
}

// Google Play subscriptionsv2.get yanıtını { urun, bitis, onayBekliyor } biçimine çevirir.
function yanitiOku(yanit, simdi = Date.now()) {
  const kalemler = (yanit.lineItems || []).filter(k => URUNLER.includes(k.productId));
  if (!kalemler.length) throw new DogrulamaHatasi('invalid-argument', 'Bilinmeyen ürün.');
  const kalem = kalemler.reduce((a, b) => (Date.parse(b.expiryTime) > Date.parse(a.expiryTime) ? b : a));
  const bitis = Date.parse(kalem.expiryTime) || 0;
  const gecerli = GECERLI.includes(yanit.subscriptionState) && bitis > simdi;
  return {
    urun: kalem.productId,
    bitis: gecerli ? bitis : 0,
    onayBekliyor: gecerli && yanit.acknowledgementState === 'ACKNOWLEDGEMENT_STATE_PENDING',
  };
}

// play: { getir(jeton), onayla(urun, jeton) }
async function dogrulaVeKaydet({ db, play, uid, jeton, zaman }) {
  if (typeof jeton !== 'string' || jeton.length < 10 || jeton.length > 2000) {
    throw new DogrulamaHatasi('invalid-argument', 'Geçersiz satın alma bilgisi.');
  }
  const sonuc = yanitiOku(await play.getir(jeton));
  const ozet = crypto.createHash('sha256').update(jeton).digest('hex');
  const satinAlma = db.collection('satinAlmalar').doc(ozet);
  // Bir satın alma yalnızca tek hesapta kullanılabilir.
  await db.runTransaction(async (t) => {
    const kayit = await t.get(satinAlma);
    if (kayit.exists && kayit.data().uid !== uid) {
      throw new DogrulamaHatasi('already-exists', 'Bu satın alma başka bir hesaba bağlı.');
    }
    t.set(satinAlma, { uid, urun: sonuc.urun });
    t.set(db.collection('abonelikler').doc(uid), { urun: sonuc.urun, jeton, bitis: zaman(sonuc.bitis) });
  });
  if (sonuc.onayBekliyor) await play.onayla(sonuc.urun, jeton);
  return { urun: sonuc.urun, bitis: sonuc.bitis };
}

module.exports = { PAKET_ADI, URUNLER, DogrulamaHatasi, yanitiOku, dogrulaVeKaydet };
