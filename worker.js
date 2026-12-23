// Cloudflare Worker. Secret needed: ROBLOX_KEY
const BADGE_IDS = ['123456']; // PUT YOUR BADGE IDS HERE
const WORDS = ['apple','river','moon','cloud','tiger','lemon','stone','piano','maple','comet','panda','coral','ember','frost','grape','honey'];

export default {
  async fetch(request, env) {
    const reply = (data, status = 200) => Response.json(data, { status, headers: { 'Access-Control-Allow-Origin': '*' } });
    const user = new URL(request.url).searchParams.get('user') || '';
    if (!/^\d{1,20}$/.test(user)) return reply({ error: 'Send a number user id' }, 400);

    // each user gets their own words, made with your secret
    const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(user + env.ROBLOX_KEY)));
    const code = 'blok ' + [...hash.slice(0, 4)].map(n => WORDS[n % 16]).join(' ');
    const profile = await fetch(`https://users.roblox.com/v1/users/${user}`);
    if (!profile.ok) return reply({ error: 'Could not read that profile' }, 502);
    if (!((await profile.json()).description || '').toLowerCase().includes(code)) return reply({ code });

    const owned = [];
    for (const id of BADGE_IDS) {
      const res = await fetch(`https://apis.roblox.com/cloud/v2/users/${user}/inventory-items?filter=badgeIds=${id}`,
        { headers: { 'x-api-key': env.ROBLOX_KEY } });
      if (!res.ok) return reply({ error: 'Roblox said ' + res.status }, 502);
      if (((await res.json()).inventoryItems || []).length) owned.push(id);
    }
    return reply({ owned });
  },
};
