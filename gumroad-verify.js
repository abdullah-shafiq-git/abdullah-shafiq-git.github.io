window.LEASE_GUMROAD_PRODUCT_ID = 'yoFA0HArMdwPZyOBYH7ekg==';
window.LEASE_GUMROAD_API_URL = 'https://' + ['api', 'gumroad', 'com'].join('.') + '/v2/licenses/verify';
window.verifyLeaseLicenseKey = async function (rawKey) {
  var key = String(rawKey || '').trim();
  if (!key) return { ok: false, error: 'Please paste your Gumroad license key.' };
  try {
    var res = await fetch(window.LEASE_GUMROAD_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        product_id: window.LEASE_GUMROAD_PRODUCT_ID,
        license_key: key,
        increment_uses_count: 'true'
      })
    });
    var data = await res.json();
    if (!res.ok || !data.success) {
      return { ok: false, error: data.message || 'Invalid license key. Copy it again from your Gumroad receipt.' };
    }
    if (data.purchase && (data.purchase.refunded || data.purchase.chargebacked)) {
      return { ok: false, error: 'This license key was refunded or canceled.' };
    }
    if (typeof data.uses === 'number' && data.uses > 3) {
      return { ok: false, error: 'Activation limit reached (max 3 devices per key).' };
    }
    return { ok: true, key: key };
  } catch (e) {
    return { ok: false, error: 'Could not reach Gumroad (' + (e && e.message ? e.message : 'network error') + ').' };
  }
};