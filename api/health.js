// Stateless smoke test. Never accept product details or personal records.
module.exports = async function health(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    res.statusCode = 405;
    return res.end(JSON.stringify({error:'method_not_allowed'}));
  }

  let ok = false;
  try {
    const {comparePurchases} = await import('../packages/domain/spending.mjs');
    const result = comparePurchases(
      {price:59000, maintenance:1000, uses:40},
      {price:40000, uses:20}, 40
    );
    ok = result.first.costPerUse === 1500 && result.difference === 500;
  } catch {
    // Do not expose the module path or runtime error to the caller.
  }
  res.statusCode = ok ? 200 : 503;
  res.end(req.method === 'HEAD' ? undefined : JSON.stringify({service:'life-agent', comparison:ok}));
};
