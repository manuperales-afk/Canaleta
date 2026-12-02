export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const data = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const appId = data.appId || 'ee35c028-2c81-46f0-8596-43bf65376441';
    const apiKey = (process.env.ONESIGNAL_API_KEY || '').trim();
    const title = data.title || 'Escola La Canaleta';
    const body = data.body || 'Nou avís del claustre';
    const url = data.url || 'https://canaleta.vercel.app';

    if (!apiKey) {
      return res.status(500).json({ error: 'Falta configurar ONESIGNAL_API_KEY a Vercel' });
    }

    const response = await fetch('https://api.onesignal.com/notifications', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Key ' + apiKey
      },
      body: JSON.stringify({
        app_id: appId,
        target_channel: 'push',
        included_segments: ['Total Subscriptions'],
        headings: { en: title, ca: title, es: title },
        contents: { en: body, ca: body, es: body },
        url: url
      })
    });

    const result = await response.json();
    return res.status(response.status).json(result);
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Error enviant notificació' });
  }
}
