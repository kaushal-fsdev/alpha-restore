import { api } from './api.js';

function loadScript() {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = resolve;
    s.onerror = () => reject(new Error('Could not load the payment window. Check your internet and try again.'));
    document.body.appendChild(s);
  });
}

// Resolves with 'paid' or 'cancelled'. Throws if the payment could not be verified.
export async function payWithRazorpay(orderNo, prefill = {}) {
  await loadScript();
  const o = await api.post(`/orders/${orderNo}/razorpay`);
  return new Promise((resolve, reject) => {
    const rz = new window.Razorpay({
      key: o.key,
      amount: o.amount,
      currency: o.currency,
      order_id: o.order_id,
      name: 'Alpha Restore',
      description: `Order ${orderNo}`,
      prefill: { name: prefill.name, contact: prefill.phone },
      theme: { color: '#1d4ed8' },
      handler: async (resp) => {
        try {
          await api.post(`/orders/${orderNo}/razorpay/verify`, resp);
          resolve('paid');
        } catch (e) {
          reject(e);
        }
      },
      modal: { ondismiss: () => resolve('cancelled') },
    });
    rz.open();
  });
}
