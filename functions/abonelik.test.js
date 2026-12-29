const test = require('node:test');
const assert = require('node:assert');
const { yanitiOku, dogrulaVeKaydet } = require('./abonelik');

const ileri = new Date(Date.now() + 864e5).toISOString();
const yanit = (ek = {}) => ({ subscriptionState: 'SUBSCRIPTION_STATE_ACTIVE', acknowledgementState: 'ACKNOWLEDGEMENT_STATE_PENDING', lineItems: [{ productId: 'pro_aylik', expiryTime: ileri }], ...ek });
function sahteDb() {
  const veri = {};
  const ref = (y) => ({ y });
  return { veri, collection: (k) => ({ doc: (id) => ref(`${k}/${id}`) }),
    runTransaction: (f) => f({ get: async (r) => ({ exists: !!veri[r.y], data: () => veri[r.y] }), set: (r, d) => { veri[r.y] = d; } }) };
}

test('aktif ve iptal edilmiş abonelik süre sonuna kadar geçerli', () => {
  assert.equal(yanitiOku(yanit()).bitis, Date.parse(ileri));
  assert.equal(yanitiOku(yanit({ subscriptionState: 'SUBSCRIPTION_STATE_CANCELED' })).bitis, Date.parse(ileri));
});
test('bekleyen, askıda veya süresi dolmuş abonelik geçersiz', () => {
  for (const s of ['PENDING', 'ON_HOLD', 'PAUSED', 'EXPIRED']) assert.equal(yanitiOku(yanit({ subscriptionState: 'SUBSCRIPTION_STATE_' + s })).bitis, 0);
  assert.equal(yanitiOku(yanit({ lineItems: [{ productId: 'pro_aylik', expiryTime: '2020-01-01T00:00:00Z' }] })).bitis, 0);
});
test('bilinmeyen ürün reddedilir', () => {
  assert.throws(() => yanitiOku(yanit({ lineItems: [{ productId: 'baska', expiryTime: ileri }] })));
});
test('satın alma onaylanır ve ikinci hesapta kullanılamaz', async () => {
  const db = sahteDb(), onay = [];
  const play = { getir: async () => yanit(), onayla: async (u) => onay.push(u) };
  const p = { db, play, jeton: 'jeton-1234567890', zaman: (x) => x };
  await dogrulaVeKaydet({ ...p, uid: 'A' });
  assert.deepEqual(onay, ['pro_aylik']);
  assert.equal(db.veri['abonelikler/A'].bitis, Date.parse(ileri));
  await assert.rejects(dogrulaVeKaydet({ ...p, uid: 'B' }), { kod: 'already-exists' });
  assert.equal(db.veri['abonelikler/B'], undefined);
});
