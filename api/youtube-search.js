module.exports = async (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).end(JSON.stringify({ error: 'method_not_allowed' }));
  }

  const key = process.env.YOUTUBE_API_KEY;
  if (!key) return res.status(503).end(JSON.stringify({ error: 'not_configured' }));

  const q = String(req.query.q || '').trim().slice(0, 120);
  if (!q) return res.status(400).end(JSON.stringify({ error: 'missing_query' }));

  try {
    const url = new URL('https://www.googleapis.com/youtube/v3/search');
    url.search = new URLSearchParams({
      part: 'snippet',
      type: 'video',
      videoEmbeddable: 'true',
      safeSearch: 'moderate',
      maxResults: '6',
      q,
      key
    }).toString();

    const response = await fetch(url.toString());
    const data = await response.json();

    if (!response.ok) {
      const reason = data && data.error && data.error.errors && data.error.errors[0] && data.error.errors[0].reason;
      console.error('YouTube API error:', response.status, reason || 'unknown');
      return res.status(response.status === 403 ? 503 : 502).end(JSON.stringify({
        error: response.status === 403 ? 'youtube_quota_or_key_error' : 'youtube_search_failed'
      }));
    }

    const items = (data.items || []).map(item => ({
      id: item.id && item.id.videoId,
      title: item.snippet && item.snippet.title || 'Recipe video',
      channel: item.snippet && item.snippet.channelTitle || 'YouTube',
      thumbnail: item.snippet && item.snippet.thumbnails && (
        item.snippet.thumbnails.medium && item.snippet.thumbnails.medium.url ||
        item.snippet.thumbnails.default && item.snippet.thumbnails.default.url
      )
    })).filter(item => item.id && item.thumbnail);

    return res.status(200).end(JSON.stringify({ items }));
  } catch (error) {
    console.error('YouTube search failed:', error);
    return res.status(502).end(JSON.stringify({ error: 'youtube_search_failed' }));
  }
};
