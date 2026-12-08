import { getCheckoutSession } from '@/lib/checkout-session';
import { CHECKOUT_SESSION_KEY } from '@/types/checkout';
import { beforeEach, describe, expect, it } from 'vitest';

const validItem = {
  cartItemId: 'cart-1',
  productId: 'prod-1',
  variantId: 'var-1',
  name: 'Kebaya Bali',
  variant: 'M',
  price: 250000,
  quantity: 2,
};

function saveSession(data: unknown) {
  const raw = typeof data === 'string' ? data : JSON.stringify(data);
  sessionStorage.setItem(CHECKOUT_SESSION_KEY, raw);
}

function itemsFrom(item: Record<string, unknown>) {
  saveSession({ items: [{ ...validItem, ...item }] });
  return getCheckoutSession()?.items ?? [];
}

describe('getCheckoutSession', { tags: ['frontend'] }, () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  it('mengembalikan null bila sessionStorage kosong', () => {
    expect(getCheckoutSession()).toBeNull();
  });

  it('mengembalikan null bila JSON rusak', () => {
    saveSession('{rusak');
    expect(getCheckoutSession()).toBeNull();
  });

  it('mengembalikan null bila items kosong', () => {
    saveSession({ items: [] });
    expect(getCheckoutSession()).toBeNull();
  });

  it('mengembalikan item yang valid apa adanya', () => {
    saveSession({ items: [validItem] });
    expect(getCheckoutSession()?.items).toEqual([validItem]);
  });

  it('membuang item dengan harga bukan angka', () => {
    expect(itemsFrom({ price: 'abc' })).toEqual([]);
  });

  it('membuang item dengan harga negatif', () => {
    expect(itemsFrom({ price: -5000 })).toEqual([]);
  });

  it('membuang item dengan jumlah pecahan', () => {
    expect(itemsFrom({ quantity: 1.5 })).toEqual([]);
  });

  it('membuang item dengan jumlah bukan angka', () => {
    expect(itemsFrom({ quantity: 'x' })).toEqual([]);
  });

  it('tetap menyimpan item valid di samping item rusak', () => {
    saveSession({
      items: [validItem, { ...validItem, cartItemId: 'cart-2', price: 'abc' }],
    });
    expect(getCheckoutSession()?.items).toEqual([validItem]);
  });
});
