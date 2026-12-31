import fs from 'node:fs';

// Βάλε όποια RSS feeds θέλετε (π.χ. Resident Advisor, Pitchfork, αθηνόραμα, κ.λπ.)
const FEEDS = [
  { name: 'Pitchfork', tag: 'Music Drop', url: 'https://pitchfork.com/feed/feed-news/rss' },
  { name: 'Resident Advisor', tag: 'Event', url: 'https://ra.co/xml/rss-news.xml' }
];

async function fetchFirstItem(feed) {
  try {
    const res = await fetch(feed.url, { headers: { 'User-Agent': 'WeGrowBot/1.0' } });
    const xml = await res.text();
    const item = xml.match(/<item>([\s\S]*?)<\/item>/)?.[1] || '';
    const title = (item.match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/)?.[1] || '').trim();
    const link = (item.match(/<link>([\s\S]*?)<\/link>/)?.[1] || '').trim();
    if (!title || !link) return null;
    return { tag: feed.tag, title, detail: `Από ${feed.name} • live RSS`, url: link };
  } catch {
    return null;
  }
}

const results = (await Promise.all(FEEDS.map(fetchFirstItem))).filter(Boolean);
const payload = {
  updatedAt: new Date().toISOString(),
  events: results.filter(r => r.tag === 'Event'),
  drops: results.filter(r => r.tag !== 'Event')
};

fs.mkdirSync('assets', { recursive: true });
fs.writeFileSync('assets/live_feed.json', JSON.stringify(payload, null, 2));
console.log('Updated assets/live_feed.json with', results.length, 'items');
