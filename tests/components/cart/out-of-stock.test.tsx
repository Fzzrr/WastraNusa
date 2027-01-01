/* eslint-disable @next/next/no-img-element */
import { CartMain } from '@/components/cart/cart-main';
import { useCart } from '@/hooks/use-cart';
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const removeMultipleMock = vi.hoisted(() => vi.fn()); // Pakai mock biar ga nyentuh data api

vi.mock('next/image', () => ({
  default: ({ src, alt }: { src: string; alt: string }) => (
    <img src={src} alt={alt} />
  ),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock('@/hooks/use-cart', () => ({
  useCart: vi.fn(),
  useUpdateCartItem: () => ({ mutate: vi.fn() }),
  useRemoveMultipleFromCart: () => ({ mutate: removeMultipleMock }),
}));

const cartItem = (id: string, name: string, price: number, stock: number) => ({
  id,
  productId: `p-${id}`,
  variantId: null,
  quantity: 1,
  variant: null,
  product: {
    name,
    price,
    clothingType: 'Batik',
    province: 'Jawa Barat',
    imageURL: null,
    variants: [{ stock }],
  },
});

beforeEach(() => {
  removeMultipleMock.mockReset();
  vi.mocked(useCart).mockReset();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('hapus produk habis', { tags: ['frontend'] }, () => {
  it('konfirmasi menyebut semua nama produk habis dan jumlah produk lain', () => {
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);

    vi.mocked(useCart).mockReturnValue({
      data: {
        items: [
          cartItem('available-1', 'Batik Kawung', 150000, 5),
          cartItem('available-2', 'Kain A', 180000, 4),
          cartItem('sold-1', 'Tenun Ikat', 200000, 0),
          cartItem('sold-2', 'Kain B', 250000, 0),
        ],
      },
      isLoading: false,
      error: null,
    } as never);

    render(<CartMain />);

    fireEvent.click(
      screen.getByRole('button', {
        name: /Hapus produk habis \(2\)/,
      }),
    );

    expect(confirmSpy).toHaveBeenCalledWith(
      'Hapus Tenun Ikat, Kain B? 2 produk lain tetap di keranjang.',
    );
  });

  it('batal konfirmasi tidak menghapus', () => {
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false);

    vi.mocked(useCart).mockReturnValue({
      data: {
        items: [
          cartItem('available-1', 'Batik Kawung', 150000, 5),
          cartItem('sold-1', 'Tenun Ikat', 200000, 0),
        ],
      },
      isLoading: false,
      error: null,
    } as never);

    render(<CartMain />);

    fireEvent.click(
      screen.getByRole('button', {
        name: /Hapus produk habis \(1\)/,
      }),
    );

    expect(confirmSpy).toHaveBeenCalledTimes(1);
    expect(removeMultipleMock).not.toHaveBeenCalled();
  });

  it('hanya produk habis yang terhapus', () => {
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);

    vi.mocked(useCart).mockReturnValue({
      data: {
        items: [
          cartItem('available-1', 'Batik Kawung', 150000, 5),
          cartItem('sold-1', 'Tenun Ikat', 200000, 0),
          cartItem('sold-2', 'Kain B', 250000, 0),
        ],
      },
      isLoading: false,
      error: null,
    } as never);

    render(<CartMain />);

    fireEvent.click(
      screen.getByRole('button', {
        name: /Hapus produk habis \(2\)/,
      }),
    );

    expect(confirmSpy).toHaveBeenCalledTimes(1);
    expect(removeMultipleMock).toHaveBeenCalledTimes(1);
    expect(removeMultipleMock).toHaveBeenCalledWith({
      cartItemIds: ['sold-1', 'sold-2'],
    });
  });
});
