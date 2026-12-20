/**
 * Membuat elemen DOM secara aman tanpa innerHTML.
 * @param {string} tag - Nama tag HTML.
 * @param {Record<string, unknown> | null} [attrs] - Atribut, event handler (`onClick`), atau `dataset`.
 * @param {...unknown} children - Anak elemen (string, number, Node, atau array bersarang).
 * @returns {HTMLElement} Elemen DOM yang baru dibuat.
 */
export function h(tag, attrs = null, ...children) {
  const el = document.createElement(tag);
  if (attrs && typeof attrs === 'object') {
    for (const [key, val] of Object.entries(attrs)) {
      if (val === undefined || val === null || val === false) continue;
      if (key === 'class' || key === 'className') {
        el.className = String(val);
      } else if (key === 'dataset' && typeof val === 'object') {
        for (const [dk, dv] of Object.entries(val)) {
          if (dv !== undefined && dv !== null) el.dataset[dk] = String(dv);
        }
      } else if (key === 'style' && typeof val === 'object') {
        Object.assign(el.style, val);
      } else if (key.startsWith('on') && typeof val === 'function') {
        el.addEventListener(key.slice(2).toLowerCase(), val);
      } else if (key === 'textContent') {
        el.textContent = String(val);
      } else if (val === true) {
        el.setAttribute(key, '');
      } else {
        el.setAttribute(key, String(val));
      }
    }
  }

  const appendChild = (child) => {
    if (child === null || child === undefined || child === false) return;
    if (Array.isArray(child)) {
      child.forEach(appendChild);
    } else if (child instanceof Node) {
      el.appendChild(child);
    } else {
      el.appendChild(document.createTextNode(String(child)));
    }
  };
  children.forEach(appendChild);
  return el;
}

/**
 * Mengambil satu elemen yang cocok dengan selector CSS.
 * @param {string} selector - Selector CSS.
 * @param {ParentNode} [root=document] - Akar pencarian.
 * @returns {Element | null} Elemen pertama yang cocok.
 */
export function qs(selector, root = document) {
  return root.querySelector(selector);
}

/**
 * Mengambil semua elemen yang cocok dengan selector CSS sebagai array.
 * @param {string} selector - Selector CSS.
 * @param {ParentNode} [root=document] - Akar pencarian.
 * @returns {Element[]} Daftar elemen yang cocok.
 */
export function qsa(selector, root = document) {
  return Array.from(root.querySelectorAll(selector));
}

/**
 * Memasang event listener dan mengembalikan fungsi pembersihnya.
 * @param {EventTarget} el - Target event.
 * @param {string} event - Nama event.
 * @param {EventListenerOrEventListenerObject} fn - Handler event.
 * @param {AddEventListenerOptions | boolean} [opts] - Opsi listener.
 * @returns {() => void} Fungsi untuk melepas listener.
 */
export function on(el, event, fn, opts) {
  if (!el) return () => {};
  el.addEventListener(event, fn, opts);
  return () => el.removeEventListener(event, fn, opts);
}

/**
 * Memasang widget secara aman dengan pembungkus try/catch.
 * @param {HTMLElement} el - Kontainer stage widget.
 * @param {(el: HTMLElement, opts?: object) => ({ destroy?: () => void } | void)} mountFn - Fungsi mount widget.
 * @param {object} [opts={}] - Opsi tambahan widget.
 * @returns {object | null} API widget yang dikembalikan atau null bila gagal.
 */
export function safeMount(el, mountFn, opts = {}) {
  if (!el || el.__widget) return el?.__widget || null;
  try {
    const api = mountFn(el, opts) || {};
    el.__widget = api;
    return api;
  } catch (err) {
    console.error('Gagal memuat widget:', err);
    el.replaceChildren(
      h('div', { class: 'callout callout--warn', role: 'alert' },
        h('div', null,
          h('div', { class: 'callout__title' }, 'Visual ini gagal dimuat'),
          h('p', null, 'Muat ulang halaman atau coba interaksi lain jika masalah berlanjut.')
        )
      )
    );
    return null;
  }
}

/**
 * Memasang widget secara lazy saat elemen mendekati viewport.
 * @param {string} selector - Selector elemen target.
 * @param {(el: HTMLElement, opts?: object) => object} mountFn - Fungsi mount widget.
 * @param {object} [opts={}] - Opsi widget.
 * @returns {() => void} Fungsi cleanup observer.
 */
export function lazyMount(selector, mountFn, opts = {}) {
  const targets = qsa(selector);
  if (targets.length === 0) return () => {};

  if (typeof IntersectionObserver !== 'function') {
    targets.forEach((el) => safeMount(el, mountFn, opts));
    return () => {};
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          observer.unobserve(entry.target);
          safeMount(entry.target, mountFn, opts);
        }
      }
    },
    { rootMargin: '200px' }
  );

  targets.forEach((el) => observer.observe(el));
  const offPrint = on(window, 'beforeprint', () => {
    targets.forEach((el) => {
      observer.unobserve(el);
      safeMount(el, mountFn, opts);
    });
  });
  return () => {
    observer.disconnect();
    offPrint();
  };
}
