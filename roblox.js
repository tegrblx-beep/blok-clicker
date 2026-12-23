// Your Worker address (no / at the end). Empty = no button.
const SERVER = 'https://snowy-night-0062.programmingteg.workers.dev';

if (SERVER) {
  const b = document.createElement('button');
  b.textContent = 'Log in with Roblox';
  b.style.cssText = 'position:fixed;right:8px;bottom:8px';
  b.onclick = () => {
    window.open(SERVER + '/login', '_blank');
    const d = document.createElement('dialog');
    d.innerHTML = '<p>Log in on the new tab, then paste your code here.</p><input aria-label="Code"><p></p><button>Claim</button> <button>Close</button>';
    document.body.append(d);
    const [claim, close] = d.querySelectorAll('button'), input = d.querySelector('input'), msg = d.querySelectorAll('p')[1];
    claim.onclick = async () => {
      try {
        const data = await (await fetch(SERVER + '/claim?code=' + encodeURIComponent(input.value.trim()))).json();
        if (data.error) { msg.textContent = data.error; return; }
        for (const badge of data.owned) S.secrets['rb_' + badge] = true;
        draw(); save();
        msg.textContent = data.owned.length ? 'Badge found! Check Skins.' : 'No badges found. Is your inventory set to Everyone?';
      } catch (e) { msg.textContent = 'Could not reach the server.'; }
    };
    close.onclick = () => d.close();
    d.onclose = () => d.remove();
    d.showModal();
  };
  document.body.append(b);
}
