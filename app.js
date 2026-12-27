// Lundblad Properties — gallery expand, lightbox, waitlist form.
(function () {
  // Show-4 galleries
  document.querySelectorAll('.gallery-toggle').forEach(function (btn) {
    var gallery = document.getElementById(btn.dataset.gallery);
    if (!gallery) return;
    var total = gallery.querySelectorAll('figure').length;
    btn.addEventListener('click', function () {
      var collapsed = gallery.classList.toggle('collapsed');
      btn.setAttribute('aria-expanded', String(!collapsed));
      btn.textContent = collapsed ? 'See all ' + total + ' photos' : 'Show less';
      if (collapsed) gallery.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  // Lightbox
  var dialog = document.getElementById('lightbox');
  if (dialog && typeof dialog.showModal === 'function') {
    var img = dialog.querySelector('img');
    document.querySelectorAll('.gallery figure img').forEach(function (el) {
      el.addEventListener('click', function () {
        img.src = el.src; img.alt = el.alt; dialog.showModal();
      });
    });
    document.getElementById('lightboxClose').addEventListener('click', function () { dialog.close(); });
    dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });
  }

  // Waitlist buttons preselect the home
  var select = document.getElementById('waitlistProperty');
  if (select) { var qp = new URLSearchParams(location.search).get('property'); if (qp) select.value = qp; }
  document.querySelectorAll('[data-waitlist-property]').forEach(function (a) {
    a.addEventListener('click', function () { if (select) select.value = a.dataset.waitlistProperty; });
  });

  // Waitlist form: POST /api/waitlist, mailto fallback if backend not bound
  var form = document.getElementById('waitlistForm');
  if (!form) return;
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var err = document.getElementById('waitlistError');
    var data = Object.fromEntries(new FormData(form).entries());
    data.name = (data.name || '').trim();
    data.email = (data.email || '').trim();
    if (data.name.length < 2) { err.textContent = 'Please add your name.'; return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.email)) { err.textContent = 'Please add a valid email.'; return; }
    err.textContent = '';
    var btn = form.querySelector('button[type=submit]');
    btn.disabled = true; btn.textContent = 'Sending…';
    fetch('/api/waitlist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (res) {
        if (res.ok && res.j.ok) {
          form.hidden = true;
          var done = document.getElementById('waitlistDone');
          document.getElementById('waitlistDoneText').textContent =
            'Thanks, ' + data.name.split(' ')[0] + ' — you\'re on the waitlist for ' + data.property + '. We\'ll email ' + data.email + ' when a home opens up.';
          done.hidden = false;
        } else {
          mailtoFallback(data);
        }
      })
      .catch(function () { mailtoFallback(data); })
      .finally(function () { btn.disabled = false; btn.textContent = 'Join the waitlist'; });

    function mailtoFallback(d) {
      var subject = encodeURIComponent('Waitlist — ' + d.property);
      var body = encodeURIComponent(
        'Name: ' + d.name + '\nEmail: ' + d.email + '\nPhone: ' + (d.phone || '') +
        '\nHome: ' + d.property + '\nNotes: ' + (d.notes || ''));
      err.textContent = 'Opening your email app to send this to us instead…';
      window.location.href = 'mailto:LundbladProperties@gmail.com?subject=' + subject + '&body=' + body;
    }
  });
})();
