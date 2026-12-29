const { initializeApp } = require('firebase-admin/app');
const { getFirestore, Timestamp } = require('firebase-admin/firestore');
const { onCall, HttpsError } = require('firebase-functions/v2/https');
const v1 = require('firebase-functions/v1');
const { GoogleAuth } = require('google-auth-library');
const { PAKET_ADI, DogrulamaHatasi, dogrulaVeKaydet } = require('./abonelik');

initializeApp();
const BOLGE = 'europe-west1';
const auth = new GoogleAuth({ scopes: 'https://www.googleapis.com/auth/androidpublisher' });
const KOK = `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${PAKET_ADI}/purchases`;

const play = {
  async getir(jeton) {
    const istemci = await auth.getClient();
    return (await istemci.request({ url: `${KOK}/subscriptionsv2/tokens/${encodeURIComponent(jeton)}` })).data;
  },
  async onayla(urun, jeton) {
    const istemci = await auth.getClient();
    await istemci.request({ method: 'POST', data: {}, url: `${KOK}/subscriptions/${urun}/tokens/${encodeURIComponent(jeton)}:acknowledge` });
  },
};

// Jeton verilirse onu, verilmezse hesapta kayıtlı olanı Google Play'den doğrular.
exports.abonelikDogrula = onCall({ region: BOLGE, maxInstances: 10 }, async (istek) => {
  const uid = istek.auth?.uid;
  if (!uid) throw new HttpsError('unauthenticated', 'Giriş yapmalısınız.');
  const db = getFirestore();
  const jeton = istek.data?.jeton || (await db.collection('abonelikler').doc(uid).get()).data()?.jeton;
  if (!jeton) return { bitis: 0 };
  try {
    return await dogrulaVeKaydet({ db, play, uid, jeton, zaman: (ms) => Timestamp.fromMillis(ms) });
  } catch (e) {
    if (e instanceof DogrulamaHatasi) throw new HttpsError(e.kod, e.message);
    console.error('Abonelik doğrulanamadı', e.response?.status, e.message);
    throw new HttpsError('unavailable', 'Satın alma şu an doğrulanamadı. Biraz sonra tekrar deneyin.');
  }
});

exports.hesapSilindi = v1.region(BOLGE).auth.user().onDelete(async (user) => {
  const db = getFirestore();
  const kayitlar = await db.collection('satinAlmalar').where('uid', '==', user.uid).get();
  const toplu = db.batch();
  kayitlar.forEach((k) => toplu.delete(k.ref));
  toplu.delete(db.collection('abonelikler').doc(user.uid));
  await toplu.commit();
});
