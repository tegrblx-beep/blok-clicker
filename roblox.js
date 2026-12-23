// Your Worker address (no / at the end). Empty = no button.
const SERVER = 'https://snowy-night-0062.programmingteg.workers.dev';

if (SERVER) {
  const b = document.createElement('button');
  b.textContent = 'Check Roblox badge';
  b.style.cssText = 'position:fixed;right:8px;bottom:8px';
  b.onclick = async () => {
    const id = prompt('Your Roblox user id (the number in your profile link)');
    if (!id) return;
    try {
      const data = await (await fetch(SERVER + '?user=' + encodeURIComponent(id.trim()))).json();
      if (data.error) return alert(data.error);
      if (data.code) return prompt('Copy this code into your Roblox About section, save, then check again:', data.code);
      if (!data.owned.length) return alert('No badges found. Is your inventory set to Everyone?');
      for (const badge of data.owned) S.secrets['rb_' + badge] = true;
      draw(); save();
      alert('Badge found! Check Skins.');
    } catch (e) { alert('Could not reach the server.'); }
  };
  document.body.append(b);
}
