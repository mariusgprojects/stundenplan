// Die App hängt ?typ=fehler|feedback&version=…&system=…&geraet=… an (FeedbackLink.swift).
  const q = new URLSearchParams(location.search);
  const clean = (v) => (v || '').slice(0, 60).replace(/[^\w .,()\-]/g, '');
  const typ = q.get('typ') === 'fehler' ? 'fehler' : 'feedback';
  document.getElementById('typ-' + typ).checked = true;

  const felder = { 'f-version': clean(q.get('version')), 'f-system': clean(q.get('system')), 'f-geraet': clean(q.get('geraet')) };
  for (const [id, wert] of Object.entries(felder)) document.getElementById(id).value = wert;
  const metaText = [felder['f-version'] && 'App ' + felder['f-version'], felder['f-system'], felder['f-geraet']].filter(Boolean).join(' · ');
  if (metaText) {
    const meta = document.getElementById('meta');
    meta.textContent = 'Wird mitgeschickt: ' + metaText;
    meta.hidden = false;
  }

  const form = document.getElementById('kontakt');
  const status = document.getElementById('status');
  const knopf = document.getElementById('senden');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const art = form.querySelector('input[name="typ"]:checked').value;
    document.getElementById('betreff').value = 'DHBW Stundenplan: ' + art;
    knopf.disabled = true;
    status.className = 'status';
    status.textContent = 'Wird gesendet …';
    try {
      const antwort = await fetch(form.action, {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: new FormData(form),
      });
      const daten = await antwort.json();
      if (!antwort.ok || !daten.success) throw new Error(daten.message || 'Fehler');
      form.reset();
      document.getElementById('typ-' + typ).checked = true;
      status.className = 'status ok';
      status.textContent = 'Danke! Deine Nachricht ist angekommen.';
    } catch {
      status.className = 'status err';
      status.textContent = 'Senden hat nicht geklappt. Bitte versuch es später nochmal.';
    } finally {
      knopf.disabled = false;
    }
  });
