// Your Worker address (no / at the end). Empty = no button.
const SERVER = 'https://snowy-night-0062.programmingteg.workers.dev';

// Sign out button, top right, only while this device is signed in
const signOut = document.createElement('button');
signOut.textContent = 'Sign out';
signOut.style.cssText = 'position:fixed;right:8px;top:8px';
const showSignOut = () => {
  try { signOut.hidden = !localStorage.getItem('blokRoblox'); } catch (e) { signOut.hidden = true; }
};
signOut.onclick = () => {
  localStorage.removeItem('blokRoblox');
  // lock every Roblox badge skin again
  for (const key in S.secrets) if (key.startsWith('rb_')) delete S.secrets[key];
  for (const k of SKINS) {
    if (!(k.unlock && String(k.unlock.secret || '').startsWith('rb_'))) continue;
    delete S.owned[k.id];
    if (S.skin === k.id) S.skin = 'normal';
  }
  draw(); save(); showSignOut();
};

function robloxPopup() {
  const d = document.createElement('dialog');
  d.innerHTML = `<h2>ROBLOX</h2><p>Type your user id</p><input class="id" inputmode="numeric" aria-label="User id">
    <input class="code" readonly aria-label="Your code" hidden><p class="msg" role="status"></p>
    <button class="check">Check</button> <button class="copy" hidden>Copy code</button> <button class="close">Close</button>`;
  document.body.append(d);
  const q = s => d.querySelector(s);
  const id = q('.id'), code = q('.code'), msg = q('.msg'), check = q('.check'), copy = q('.copy');
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem('blokRoblox')); } catch (e) {}
  check.onclick = async () => {
    check.disabled = true;
    msg.textContent = 'Checking...';
    try {
      const user = id.value.trim();
      const pass = saved && saved.user === user ? '&pass=' + encodeURIComponent(saved.pass) : '';
      const data = await (await fetch(SERVER + '?user=' + encodeURIComponent(user) + pass)).json();
      if (data.pass) {
        saved = { user, pass: data.pass };
        try { localStorage.setItem('blokRoblox', JSON.stringify(saved)); } catch (e) {}
        showSignOut();
      }
      code.hidden = copy.hidden = !data.code;
      if (data.error) msg.textContent = data.error;
      else if (data.code) {
        code.value = data.code;
        msg.textContent = 'Put this code in your Roblox About section, save, then press Check again.';
      } else if (!data.owned.length) msg.textContent = 'No badges found. Is your inventory set to Everyone?';
      else {
        for (const badge of data.owned) S.secrets['rb_' + badge] = true;
        draw(); save();
        msg.textContent = '★ Badge found! Check Skins. You can remove the code now.';
      }
    } catch (e) { msg.textContent = 'Could not reach the server.'; }
    check.disabled = false;
  };
  copy.onclick = () => {
    code.select();
    if (navigator.clipboard) navigator.clipboard.writeText(code.value).then(() => copy.textContent = 'Copied!');
  };
  id.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); check.click(); } };
  q('.close').onclick = () => d.close();
  d.onclose = () => d.remove();
  d.showModal();
  if (saved) { id.value = saved.user; check.click(); }
}

if (SERVER) {
  const b = document.createElement('button');
  b.textContent = 'Check Roblox badge';
  b.style.cssText = 'position:fixed;right:8px;bottom:8px';
  b.onclick = robloxPopup;
  document.body.append(b, signOut);
  showSignOut();
}
