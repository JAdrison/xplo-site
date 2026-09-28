/* Formulário de produção. Mantém o contrato do webhook existente;
 * campos de qualificação seguem também em bottleneck para compatibilidade.
 * Só confirma o pedido quando o servidor retorna saved: true.
 */
(() => {
  const ENDPOINT = 'https://n8n.xplolab.cloud/webhook/site-xplo-lead';
  const WHATSAPP = '5585997089348';

  const params = new URLSearchParams(window.location.search);
  const tracking = {};
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id', 'fbclid', 'gclid'].forEach((key) => {
    const value = params.get(key);
    if (value) tracking[key] = value.slice(0, 300);
  });

  const maskPhone = (raw) => {
    const d = raw.replace(/\D/g, '').slice(0, 11);
    if (d.length === 0) return '';
    if (d.length <= 2) return `(${d}`;
    if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  };

  document.querySelectorAll('[data-lead-form]').forEach((form) => {
    const phone = form.querySelector('input[name="whatsapp"]');
    const status = form.querySelector('[data-form-status]');
    const button = form.querySelector('button[type="submit"]');
    const success = document.getElementById(form.dataset.success || '');

    phone?.addEventListener('input', () => {
      phone.value = maskPhone(phone.value);
      phone.setCustomValidity('');
    });

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (button?.disabled) return;
      const data = new FormData(form);
      const digits = String(data.get('whatsapp') || '').replace(/\D/g, '');
      if (phone && (digits.length < 10 || digits.length > 11)) {
        phone.setCustomValidity('Informe o WhatsApp com DDD, por exemplo (85) 99999-9999.');
      }
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      const payload = {
        name: String(data.get('nome') || '').trim(),
        phone: String(data.get('whatsapp') || '').trim(),
        lodging: String(data.get('hospedagem') || '').trim(),
        bottleneck: `${String(data.get('gargalo') || '')} | Faturamento mensal: ${String(data.get('faturamento') || '')} | Contato sobre diagnóstico autorizado`,
        hospedagem: String(data.get('hospedagem') || '').trim(),
        faturamento: String(data.get('faturamento') || ''),
        gargalo: String(data.get('gargalo') || ''),
        consentimento: Boolean(data.get('consentimento')),
        source: form.dataset.source || 'site-xplo',
        page: window.location.href,
        ...tracking,
        submittedAt: new Date().toISOString(),
      };

      if (button) button.disabled = true;
      if (status) status.textContent = 'Enviando…';

      try {
          const response = await fetch(ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });
          const result = await response.json().catch(() => ({}));
          if (!response.ok || result.saved !== true) throw new Error('Não foi possível confirmar o registro.');

        window.dispatchEvent(new CustomEvent('xplo:lead', { detail: payload }));
        if (status) status.textContent = '';
        if (success) {
          const first = payload.name.split(/\s+/)[0] || '';
          success.querySelectorAll('[data-lead-name]').forEach((el) => { el.textContent = first; });
          const message = `Olá! Sou ${payload.name}, da ${payload.hospedagem}. Acabei de pedir o diagnóstico no site da XPLO.`;
          success.querySelectorAll('[data-wa-link]').forEach((el) => {
            el.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`;
          });
          form.hidden = true;
          success.hidden = false;
          success.focus({ preventScroll: true });
          success.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      } catch (error) {
        if (status) status.textContent = 'Não conseguimos enviar agora. Tente de novo ou chame a XPLO no WhatsApp.';

      } finally {
        if (button) button.disabled = false;
      }
    });
  });

  const year = document.querySelectorAll('[data-year]');
  year.forEach((el) => { el.textContent = String(new Date().getFullYear()); });
})();
