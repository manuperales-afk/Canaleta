// Funció serverless de Netlify per enviar notificacions push via OneSignal v16 sense bloquejos CORS
exports.handler = async function (event) {
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'POST, OPTIONS'
      },
      body: ''
    };
  }

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method Not Allowed' }) };
  }

  try {
    const data = JSON.parse(event.body || '{}');
    const appId = data.appId || 'ee35c028-2c81-46f0-8596-43bf65376441';
    const apiKey = (process.env.ONESIGNAL_API_KEY || '').trim();
    const title = data.title || 'Escola La Canaleta';
    const body = data.body || 'Nou avís del claustre';
    const url = data.url || 'https://canaleta.netlify.app';

    if (!apiKey) {
      return {
        statusCode: 500,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
        body: JSON.stringify({ error: 'Falta configurar ONESIGNAL_API_KEY a Netlify' })
      };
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

    return {
      statusCode: response.status,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      },
      body: JSON.stringify(result)
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify({ error: err.message || 'Error enviant notificació' })
    };
  }
};
