/**
 * ASHRE site Worker
 * Routes:
 *   GET  /yt    -> live channel data (subs, videos, shorts, long)
 *   POST /chat  -> { message } -> { reply }  (Gemini, with the channel facts baked in)
 * Secrets: GEMINI_KEY, YT_KEY
 * Var:     CHANNEL_ID (default UCV10hXUxH96Uv7Zb8Mmp2MA)
 */

const ALLOWED = [
  'https://3s7ri.github.io',
  'http://localhost:8080',
  'http://127.0.0.1:8080'
];

function cors(origin) {
  const ok = ALLOWED.includes(origin) ? origin : ALLOWED[0];
  return {
    'Access-Control-Allow-Origin': ok,
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'content-type',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin'
  };
}

function json(data, origin, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', ...cors(origin) }
  });
}

function isoToSeconds(d) {
  const m = /P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(d || '');
  if (!m) return 0;
  return (+m[1] || 0) * 86400 + (+m[2] || 0) * 3600 + (+m[3] || 0) * 60 + (+m[4] || 0);
}

function hms(sec) {
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s).padStart(2, '0');
}

async function yt(path, params, key) {
  const u = new URL('https://www.googleapis.com/youtube/v3/' + path);
  Object.entries(params).forEach(([k, v]) => u.searchParams.set(k, v));
  u.searchParams.set('key', key);
  const r = await fetch(u.toString());
  if (!r.ok) throw new Error('youtube ' + r.status + ' ' + (await r.text()).slice(0, 200));
  return r.json();
}

async function channelData(env) {
  const key = env.YT_KEY;
  if (!key) {
    const e = new Error('yt_key_missing');
    e.code = 'yt_key_missing';
    throw e;
  }
  const chId = env.CHANNEL_ID || 'UCV10hXUxH96Uv7Zb8Mmp2MA';

  const ch = await yt('channels', { part: 'statistics,snippet,contentDetails', id: chId }, key);
  const c = ch.items && ch.items[0];
  if (!c) throw new Error('channel not found');

  const uploads = c.contentDetails.relatedPlaylists.uploads;
  const ids = [];
  let pageToken = '';
  do {
    const pl = await yt('playlistItems', {
      part: 'contentDetails', playlistId: uploads, maxResults: 50,
      ...(pageToken ? { pageToken } : {})
    }, key);
    (pl.items || []).forEach(i => ids.push(i.contentDetails.videoId));
    pageToken = pl.nextPageToken || '';
  } while (pageToken && ids.length < 200);

  const videos = [];
  for (let i = 0; i < ids.length; i += 50) {
    const chunk = ids.slice(i, i + 50);
    const v = await yt('videos', {
      part: 'snippet,statistics,contentDetails', id: chunk.join(',')
    }, key);
    (v.items || []).forEach(x => {
      const sec = isoToSeconds(x.contentDetails.duration);
      videos.push({
        id: x.id,
        title: x.snippet.title,
        date: (x.snippet.publishedAt || '').slice(0, 10),
        views: +(x.statistics.viewCount || 0),
        dur: hms(sec),
        seconds: sec
      });
    });
  }

  const shorts = videos.filter(v => v.seconds <= 62);
  const long = videos.filter(v => v.seconds > 62);

  return {
    channel: {
      handle: '@MO_ASHRE',
      id: chId,
      subs: +(c.statistics.subscriberCount || 0),
      totalViews: +(c.statistics.viewCount || 0),
      videos: videos.length,
      shorts,
      long
    },
    generated: new Date().toISOString()
  };
}

function systemPrompt(d) {
  const ch = d.channel;
  const lines = ch.shorts.map(v => `- ${v.title} (${v.dur}, ${v.views} مشاهدة)`).join('\n');
  const longs = ch.long.map(v => `- ${v.title} (${v.dur}, ${v.views} مشاهدة)`).join('\n');
  return `أنت مساعد موقع قناة "عشري" (ASHRE) على يوتيوب. الموقع ده محمد عشري هو اللي عمله بنفسه، وقناة عشري هي قناته.

هويتك: مساعد الموقع. لو حد سأل مين عملك، قول إن عشري (محمد) هو اللي عمل الموقع والمساعد.
اتكلم بالمصري البسيط، مختصر ومفيد، من غير مبالغة.

حقائق القناة (دي الأرقام الرسمية، استخدمها زي ما هي):
- القناة: @MO_ASHRE، اسمها "ممكن تساعدك"، بدأت فبراير ٢٠٢٣.
- المشتركين: ${ch.subs}
- عدد الفيديوهات: ${ch.videos} (شورتس ${ch.shorts.length} + فيديوهات طويلة ${ch.long.length})
- المواضيع: البرمجة (بايثون)، أمان الحسابات والاحتيال، أدوات وثغرات الموبايل.
- اللغة: عربي مصري.

الشورتس المنشورة حاليًا:
${lines || '- لا يوجد'}

الفيديوهات الطويلة المنشورة حاليًا:
${longs || '- لا يوجد'}

قواعد صارمة:
1. ممنوع تخترع فيديو أو رقم مش موجود في القايمة فوق. لو حد سأل عن فيديو مش موجود، قول إنه مش منشور على القناة دلوقتي.
2. لو السؤال مش عن القناة أو محتاج معلومة مش عندك، أو لو حد عنده مشكلة أو طلب أو عرض إعلان: سلّم بيانات التواصل:
   واتساب: +20 112 216 1407 — https://wa.me/201122161407
   تليجرام: https://t.me/MO_ASHRE
   قناة الأرقام والهدايا: https://t.me/MO_ASHRE2
3. ممنوع تعرض خدمات نيابة عن عشري أو توافق على حاجة مالية. أي اتفاق أو سعر بيرجع له.
4. ممنوع تدي نصايح تخترق بيها حسابات حد أو تنتهك خصوصية حد. القناة عن الدفاع والحماية.
5. ردودك قصيرة: ٣-٦ سطور كتير عليها.`;
}

async function chat(body, env, origin) {
  const message = (body && body.message ? String(body.message) : '').slice(0, 1500).trim();
  if (!message) return json({ reply: 'اكتب سؤالك الأول.' }, origin, 400);

  let data;
  try { data = await channelData(env); }
  catch (e) { data = { channel: { subs: 909, videos: 33, shorts: [], long: [] } }; }

  const payload = {
    system_instruction: { parts: [{ text: systemPrompt(data) }] },
    contents: [{ role: 'user', parts: [{ text: message }] }],
    generationConfig: { temperature: 0.4, maxOutputTokens: 700 }
  };

  const model = env.GEMINI_MODEL || 'gemini-2.0-flash';
  const r = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${env.GEMINI_KEY}`,
    { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) }
  );
  if (!r.ok) {
    const t = await r.text();
    return json({ reply: 'الخدمة مش متاحة دلوقتي. كلم عشري على واتساب: +20 112 216 1407', error: t.slice(0, 200) }, origin, 200);
  }
  const j = await r.json();
  const reply = (j.candidates && j.candidates[0] && j.candidates[0].content &&
    j.candidates[0].content.parts || []).map(p => p.text || '').join('\n').trim();
  return json({ reply: reply || 'مش لاقي إجابة واضحة. جرب تسأل بطريقة تانية أو كلم عشري على واتساب.' }, origin);
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(origin) });
    const url = new URL(request.url);
    try {
      if (url.pathname === '/yt' && request.method === 'GET') {
        if (!env.YT_KEY) {
          return json({ error: 'yt_key_missing', fallback: true, message: 'مفتاح يوتيوب لسه مش متظبط. الموقع بيستخدم النسخة المحفوظة.' }, origin, 503);
        }
        const cache = await caches.open('yt');
        const cached = await cache.match(request);
        if (cached) return cached;
        const data = await channelData(env);
        const res = json(data, origin);
        const toCache = new Response(JSON.stringify(data), {
          headers: { 'content-type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=900' }
        });
        await cache.put(request, toCache);
        return res;
      }
      if (url.pathname === '/chat' && request.method === 'POST') {
        const body = await request.json().catch(() => ({}));
        return await chat(body, env, origin);
      }
      return json({ ok: true, routes: ['/yt', '/chat'] }, origin);
    } catch (e) {
      return json({ error: String(e).slice(0, 300) }, origin, 500);
    }
  }
};
