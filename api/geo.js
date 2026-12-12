module.exports = (req, res) => {
  const h = req.headers;
  const dec = v => { try { return v ? decodeURIComponent(v) : null } catch (e) { return v || null } };
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({
    country: h['x-vercel-ip-country'] || null,
    region: h['x-vercel-ip-country-region'] || null,
    city: dec(h['x-vercel-ip-city'])
  }));
};
