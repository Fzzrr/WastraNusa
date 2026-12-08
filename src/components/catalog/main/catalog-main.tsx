'use client';

import { CatalogFiltersSidebar } from '@/components/catalog/main/catalog-filters-sidebar';
import type { PricePresetKey } from '@/components/catalog/main/catalog-filters-sidebar';
import { Gender } from '@/generated/prisma/enums';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import {
  CATALOG_PAGE_SIZE,
  DEFAULT_CATALOG_SORT,
  useProductCatalog,
} from '@/hooks/use-product-catalog';
import type { ProductCatalogSortBy } from '@/types/product';
import { useEffect, useMemo, useRef, useState } from 'react';

import { CatalogMainHeader } from './catalog-main-header';
import { CatalogPagination } from './catalog-pagination';
import {
  CatalogProductGrid,
  CatalogProductGridSkeleton,
} from './catalog-product-grid';
import { CatalogProductToolbar } from './catalog-product-toolbar';

const Catalog_SORT_OPTIONS: Array<{
  label: string;
  value: ProductCatalogSortBy;
}> = [
  { label: 'Terbaru', value: 'newest' },
  { label: 'Terlama', value: 'oldest' },
  { label: 'Harga ↑', value: 'price_asc' },
  { label: 'Harga ↓', value: 'price_desc' },
  { label: 'Nama A-Z', value: 'name_asc' },
  { label: 'Nama Z-A', value: 'name_desc' },
];

const PRICE_PRESET_VALUES: Record<
  PricePresetKey,
  { min?: number; max?: number }
> = {
  all: {},
  'lt-200k': { max: 200000 },
  '200k-500k': { min: 200000, max: 500000 },
  '500k-1m': { min: 500000, max: 1000000 },
  '1m-3m': { min: 1000000, max: 3000000 },
  'gt-3m': { min: 3000000 },
};

function parsePriceInput(value: string): number | undefined {
  const rawValue = value.replace(/[^\d]/g, '');
  if (!rawValue) {
    return undefined;
  }

  const numericValue = Number(rawValue);
  return Number.isFinite(numericValue) ? numericValue : undefined;
}

function buildCatalogUrl(category?: string, search?: string) {
  const params = new URLSearchParams();
  if (category) {
    params.set('type', category);
  }
  if (search) {
    params.set('q', search);
  }
  const query = params.toString();
  return query ? `/catalog?${query}` : '/catalog';
}

export function CatalogMain({
  initialCategory,
  initialSearch,
}: {
  initialCategory?: string;
  initialSearch?: string;
}) {
  const [activeSort, setActiveSort] =
    useState<ProductCatalogSortBy>(DEFAULT_CATALOG_SORT);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [prevInitialCategory, setPrevInitialCategory] =
    useState(initialCategory);
  const [searchInput, setSearchInput] = useState(initialSearch ?? '');
  const debouncedSearch = useDebouncedValue(searchInput.trim());
  const hasMountedRef = useRef(false);
  const [selectedIsland, setSelectedIsland] = useState<string>();
  const [selectedSize, setSelectedSize] = useState<string>();
  const [selectedGender, setSelectedGender] = useState<Gender>();
  const [inStockOnly, setInStockOnly] = useState(false);
  const [selectedPricePreset, setSelectedPricePreset] =
    useState<PricePresetKey>('all');
  const [minPriceInput, setMinPriceInput] = useState('');
  const [maxPriceInput, setMaxPriceInput] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  if (initialCategory !== prevInitialCategory) {
    setPrevInitialCategory(initialCategory);
    setSelectedCategory(initialCategory);
  }

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }

    const currentParams = new URLSearchParams(window.location.search);
    const nextUrl = buildCatalogUrl(selectedCategory, debouncedSearch);
    const currentUrl = buildCatalogUrl(
      currentParams.get('type') || undefined,
      currentParams.get('q') || undefined,
    );

    if (nextUrl !== currentUrl) {
      window.history.replaceState(null, '', nextUrl);
    }
  }, [debouncedSearch, selectedCategory]);

  const filters = useMemo(
    () => ({
      minPrice: parsePriceInput(minPriceInput),
      maxPrice: parsePriceInput(maxPriceInput),
      island: selectedIsland,
      clothingType: selectedCategory,
      q: debouncedSearch || undefined,
      size: selectedSize,
      gender: selectedGender,
      inStock: inStockOnly ? true : undefined,
      sortBy: activeSort,
    }),
    [
      activeSort,
      debouncedSearch,
      inStockOnly,
      maxPriceInput,
      minPriceInput,
      selectedCategory,
      selectedGender,
      selectedIsland,
      selectedSize,
    ],
  );

  const { data, error, isPending } = useProductCatalog(
    currentPage,
    CATALOG_PAGE_SIZE,
    filters,
  );
  const showLoadingSkeleton = isPending && !data;

  const products = data?.items ?? [];
  const meta = data?.meta;

  const handlePricePresetChange = (preset: PricePresetKey) => {
    setCurrentPage(1);
    setSelectedPricePreset(preset);
    setMinPriceInput(PRICE_PRESET_VALUES[preset].min?.toString() ?? '');
    setMaxPriceInput(PRICE_PRESET_VALUES[preset].max?.toString() ?? '');
  };

  const resetFilters = () => {
    setCurrentPage(1);
    setActiveSort('newest');
    setSelectedCategory(undefined);
    setSearchInput('');
    setSelectedIsland(undefined);
    setSelectedSize(undefined);
    setSelectedGender(undefined);
    setInStockOnly(false);
    setSelectedPricePreset('all');
    setMinPriceInput('');
    setMaxPriceInput('');
  };

  return (
    <main className="border-t border-[#dbd4c7]">
      <CatalogMainHeader
        totalProducts={meta?.stats?.totalProducts ?? meta?.totalItems ?? 0}
        totalIslands={meta?.stats?.totalIslands ?? meta?.islands?.length ?? 0}
        images={products.map((product) => product.imageURL)}
      />

      <section className="border-y border-[#d4ccbe] bg-[#e8e3d9] py-6">
        <div className="mx-auto grid w-full grid-cols-1 max-w-[1320px] gap-4 px-4 md:px-6 lg:px-8 xl:grid-cols-[280px_minmax(0,1fr)]">
          <CatalogFiltersSidebar
            totalProducts={meta?.stats?.totalProducts ?? meta?.totalItems ?? 0}
            categories={meta?.categories ?? []}
            islands={meta?.islands ?? []}
            sizes={meta?.sizes ?? []}
            genders={meta?.genders ?? []}
            selectedCategory={selectedCategory}
            selectedIsland={selectedIsland}
            selectedSize={selectedSize}
            selectedGender={selectedGender}
            inStockOnly={inStockOnly}
            minPriceInput={minPriceInput}
            maxPriceInput={maxPriceInput}
            selectedPricePreset={selectedPricePreset}
            onCategoryChange={(value: string | undefined) => {
              setCurrentPage(1);
              setSelectedCategory(value);
            }}
            onIslandChange={(value: string | undefined) => {
              setCurrentPage(1);
              setSelectedIsland(value);
            }}
            onSizeChange={(value: string | undefined) => {
              setCurrentPage(1);
              setSelectedSize(value);
            }}
            onGenderChange={(value: string | undefined) => {
              setCurrentPage(1);
              setSelectedGender(value as Gender | undefined);
            }}
            onInStockOnlyChange={(value: boolean) => {
              setCurrentPage(1);
              setInStockOnly(value);
            }}
            onMinPriceChange={(value: string) => {
              setCurrentPage(1);
              setSelectedPricePreset('all');
              setMinPriceInput(value.replace(/[^\d]/g, ''));
            }}
            onMaxPriceChange={(value: string) => {
              setCurrentPage(1);
              setSelectedPricePreset('all');
              setMaxPriceInput(value.replace(/[^\d]/g, ''));
            }}
            onPricePresetChange={handlePricePresetChange}
            onResetFilters={resetFilters}
          />

          <div className="min-w-0">
            <CatalogProductToolbar
              activeSort={activeSort}
              sortOptions={Catalog_SORT_OPTIONS}
              productCount={meta?.totalItems ?? products.length}
              searchValue={searchInput}
              categories={meta?.categories ?? []}
              selectedCategory={selectedCategory}
              onSearchChange={(value) => {
                setCurrentPage(1);
                setSearchInput(value);
              }}
              onCategoryChange={(value) => {
                setCurrentPage(1);
                setSelectedCategory(value);
              }}
              onSortChange={(sortValue) => {
                setCurrentPage(1);
                setActiveSort(sortValue);
              }}
            />

            {showLoadingSkeleton ? <CatalogProductGridSkeleton /> : null}

            {!showLoadingSkeleton && !isPending && error ? (
              <div className="mt-4 rounded-2xl border border-[#e2c9bb] bg-[#fbf1eb] p-6 text-sm text-[#8b5e4a]">
                Gagal memuat data produk. Silakan coba lagi.
              </div>
            ) : null}

            {!error && products.length > 0 ? (
              <CatalogProductGrid products={products} />
            ) : null}

            {!isPending && !error && products.length === 0 ? (
              <div className="mt-4 rounded-2xl border border-[#d8cfbf] bg-[#fbf8f2] p-6 text-sm text-[#4f6658]">
                Belum ada produk yang sesuai dengan filter saat ini.
              </div>
            ) : null}

            {(meta?.totalPages ?? 0) > 1 ? (
              <CatalogPagination
                currentPage={currentPage}
                totalPages={meta?.totalPages ?? 1}
                onPageChange={setCurrentPage}
              />
            ) : null}
          </div>
        </div>
      </section>
    </main>
  );
}
