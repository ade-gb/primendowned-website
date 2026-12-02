(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  const storageKey = 'primendowned-bag-v2';
  let bagItems = [];
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || sessionStorage.getItem(storageKey) || '[]');
    if (Array.isArray(saved)) bagItems = saved.map(item => typeof item === 'string' ? { name: item, price: 'Price to confirm' } : item).filter(item => item && item.name);
  } catch { /* A malformed or unavailable session bag starts empty. */ }

  document.body.insertAdjacentHTML('beforeend', `
    <dialog class="bag-dialog" aria-labelledby="bag-dialog-title">
      <div class="bag-dialog-head"><div><span class="bag-dialog-eyebrow">YOUR SELECTION</span><h2 id="bag-dialog-title">Shopping bag <span class="bag-dialog-count"></span></h2></div><button class="bag-dialog-close" type="button" aria-label="Close shopping bag"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button></div>
      <div class="bag-dialog-content" aria-live="polite"></div>
      <div class="bag-dialog-footer"></div>
    </dialog>`);

  const dialog = $('.bag-dialog');
  const content = $('.bag-dialog-content', dialog);
  const footer = $('.bag-dialog-footer', dialog);
  const toast = $('.toast');
  let toastTimer;
  const notify = message => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
  };
  const save = () => {
    try { localStorage.setItem(storageKey, JSON.stringify(bagItems)); }
    catch { try { sessionStorage.setItem(storageKey, JSON.stringify(bagItems)); } catch { /* Bag remains usable for this page session. */ } }
  };
  const updateBadge = () => {
    const count = bagItems.length;
    const badge = $('.bag-count');
    const button = $('.bag-button');
    if (badge) badge.textContent = String(count);
    button?.setAttribute('aria-label', `Shopping bag, ${count} ${count === 1 ? 'item' : 'items'}`);
  };
  const renderBag = () => {
    $('.bag-dialog-count', dialog).textContent = bagItems.length ? `(${bagItems.length})` : '';
    if (!bagItems.length) {
      content.innerHTML = '<div class="bag-empty"><p>Your bag is empty.</p><span>Explore the shop to find the right technology for you.</span></div>';
      footer.innerHTML = '<button class="bag-continue" type="button" data-bag-close>Continue shopping</button>';
      return;
    }
    content.innerHTML = `<ul class="bag-items">${bagItems.map((item, index) => `<li class="bag-item"><div><strong>${escapeHTML(item.name)}</strong><span>${escapeHTML(item.price || 'Price to confirm')}</span></div><button class="bag-remove" type="button" data-bag-remove="${index}" aria-label="Remove ${escapeHTML(item.name)} from bag">Remove</button></li>`).join('')}</ul>`;
    const message = [
      'Hi Primendowned, I’d like to order:',
      ...bagItems.map(item => `• ${item.name} — ${item.price || 'price to confirm'}`),
      'Please confirm availability, condition, delivery, and how I can complete payment.'
    ].join('\n');
    footer.innerHTML = `<p>We’ll confirm stock, condition, and final pricing before payment.</p><a class="bag-order" href="https://wa.me/2347017203243?text=${encodeURIComponent(message)}" target="_blank" rel="noopener noreferrer">Order on WhatsApp <span aria-hidden="true"><i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></span></a>`;
  };

  updateBadge();
  renderBag();
  $('.bag-button')?.addEventListener('click', () => { renderBag(); dialog.showModal(); });
  dialog.addEventListener('click', event => {
    const removeButton = event.target.closest('[data-bag-remove]');
    if (removeButton) {
      bagItems.splice(Number(removeButton.dataset.bagRemove), 1);
      save(); updateBadge(); renderBag();
    }
    if (event.target.closest('.bag-dialog-close, [data-bag-close]') || event.target === dialog) dialog.close();
  });
  document.addEventListener('click', event => {
    const button = event.target.closest('.quick-add');
    if (!button) return;
    event.preventDefault();
    event.stopPropagation();
    const card = button.closest('.product-card');
    const name = button.dataset.product || $('h3', card)?.textContent?.trim() || 'Selected product';
    const price = $('.product-price', card)?.textContent?.trim() || 'Price to confirm';
    bagItems.push({ name, price });
    save(); updateBadge(); renderBag(); notify(`${name} added to your bag`);
  });
})();
