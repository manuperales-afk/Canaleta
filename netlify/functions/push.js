// Funció serverless de Netlify per enviar notificacions push via OneSignal sense bloquejos CORS en iOS/Safari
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
    const apiKey = process.env.ONESIGNAL_API_KEY || 'os_v2_app_5y24akbmqfdpbbmwio7wkn3eieypio7zdxqusu4lv5s6lbmqpkt7756corhvsghmu46j3h5y6yozrpzitgnznmacaxvnc7wfwpx47oy';
    const title = data.title || 'Escola La Canaleta';
    const body = data.body || 'Nou avís del claustre';
    const url = data.url || 'https://canaleta.netlify.app';

    const response = await fetch('https://api.onesignal.com/notifications?c=push', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Key ' + apiKey
      },
      body: JSON.stringify({
        app_id: appId,
        included_segments: ['Subscribed Users', 'Total Subscriptions'],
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
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: err.message || 'Error enviant notificació' })
    };
  }
};
