// Simple frontend with image support
const api = (path, opts={}) => fetch('/api' + path, opts).then(r => r.json());

const itemsDiv = document.getElementById('items');
const form = document.getElementById('addForm');

function render(items) {
  itemsDiv.innerHTML = '';
  if (!items.length) {
    itemsDiv.innerHTML = '<p>No surplus posted yet.</p>';
    return;
  }
  items.forEach(it => {
    const div = document.createElement('div');
    div.className = 'card' + (it.claimed ? ' claimed' : '');
    const imgSrc = it.image ? '/images/' + escapeHtml(it.image) : '/images/wheat.jpg';
    div.innerHTML = `
      <img src="${imgSrc}" alt="${escapeHtml(it.name)}">
      <h3>${escapeHtml(it.name)} <small class="meta">(${it.quantity} ${escapeHtml(it.unit)})</small></h3>
      <div class="meta">Location: ${escapeHtml(it.location || '—')}</div>
      <div class="meta">Notes: ${escapeHtml(it.notes || '—')}</div>
      <div class="meta">ID: ${it.id}</div>
      <div style="margin-top:8px;">
        ${it.claimed ? '<span class="meta">Claimed — matched</span>' : '<button class="btn" data-id="'+it.id+'">Claim / Match</button>'}
      </div>
    `;
    itemsDiv.appendChild(div);
  });

  document.querySelectorAll('.btn').forEach(btn => {
    btn.onclick = async () => {
      const id = btn.getAttribute('data-id');
      try {
        const res = await api('/claim/' + id, { method: 'POST' });
        if (res.error) return alert('Error: ' + res.error);
        await load();
        alert('Item claimed — please coordinate pickup/donation.');
      } catch (err) {
        alert('Network error');
      }
    };
  });
}

async function load() {
  const items = await api('/items');
  render(items);
}

form.onsubmit = async (e) => {
  e.preventDefault();
  const payload = {
    name: document.getElementById('name').value.trim(),
    quantity: Number(document.getElementById('quantity').value),
    unit: document.getElementById('unit').value.trim(),
    location: document.getElementById('location').value.trim(),
    expiresAt: document.getElementById('expiresAt').value || null,
    notes: document.getElementById('notes').value.trim(),
    image: document.getElementById('image').value.trim()
  };
  try {
    const res = await api('/items', {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify(payload)
    });
    if (res.error) return alert('Error: ' + res.error);
    form.reset();
    load();
    alert('Surplus shared — thank you!');
  } catch (err) {
    alert('Network error');
  }
};

function escapeHtml(s){ if(!s) return ''; return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

load();
