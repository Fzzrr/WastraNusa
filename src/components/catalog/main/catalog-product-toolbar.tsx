import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import type {
  ProductCatalogSortBy,
  ProductFilterOption,
} from '@/types/product';
import {
  ArrowDown,
  ArrowDownAZ,
  ArrowUp,
  ArrowUpAZ,
  ArrowUpDown,
  Clock,
  History,
  Package,
  Search,
  X,
} from 'lucide-react';

const SORT_ICONS: Record<ProductCatalogSortBy, typeof Clock> = {
  newest: Clock,
  oldest: History,
  price_asc: ArrowUp,
  price_desc: ArrowDown,
  name_asc: ArrowDownAZ,
  name_desc: ArrowUpAZ,
};

type CatalogProductToolbarProps = {
  activeSort: ProductCatalogSortBy;
  sortOptions: Array<{
    label: string;
    value: ProductCatalogSortBy;
  }>;
  productCount: number;
  searchValue?: string;
  categories?: ProductFilterOption[];
  selectedCategory?: string;
  onSearchChange?: (value: string) => void;
  onCategoryChange?: (value?: string) => void;
  onSortChange: (option: ProductCatalogSortBy) => void;
};

export function CatalogProductToolbar({
  activeSort,
  sortOptions,
  productCount,
  searchValue = '',
  categories = [],
  selectedCategory,
  onSearchChange,
  onCategoryChange,
  onSortChange,
}: CatalogProductToolbarProps) {
  const categoryOptions =
    selectedCategory &&
    !categories.some((category) => category.name === selectedCategory)
      ? [{ name: selectedCategory, count: 0, active: true }, ...categories]
      : categories;

  return (
    <Card className="rounded-2xl border-0 bg-[#fbf8f2] px-3 py-3 shadow-[0_1px_2px_rgba(60,41,15,0.04),0_12px_28px_rgba(89,69,38,0.06)] ring-1 ring-[#e3d9c7] sm:px-4">
      <div className="flex flex-col gap-3">
        {onSearchChange || onCategoryChange ? (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_220px]">
            {onSearchChange ? (
              <div className="relative min-w-0">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#68746a]"
                />
                <Input
                  type="search"
                  value={searchValue}
                  onChange={(event) => onSearchChange(event.target.value)}
                  placeholder="Cari produk, motif, atau daerah..."
                  aria-label="Cari produk"
                  className="h-10 w-full rounded-xl border-[#e2dac9] bg-white pr-9 pl-9 text-sm text-[#2f4f3f] placeholder:text-[#869188] focus-visible:border-[#2f5f49] focus-visible:ring-[#2f5f49]/15 [&::-webkit-search-cancel-button]:hidden"
                />
                {searchValue ? (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    aria-label="Hapus pencarian"
                    className="absolute top-1/2 right-2.5 flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[#68746a] transition-colors hover:bg-[#efeadf] hover:text-[#2f5f49]"
                  >
                    <X className="size-3.5" />
                  </button>
                ) : null}
              </div>
            ) : null}

            {onCategoryChange ? (
              <select
                aria-label="Filter kategori produk"
                value={selectedCategory ?? ''}
                onChange={(event) =>
                  onCategoryChange(event.target.value || undefined)
                }
                className="h-10 w-full min-w-0 cursor-pointer rounded-xl border border-[#e2dac9] bg-white px-3 text-sm font-medium text-[#2f4f3f] outline-none transition-colors focus:border-[#2f5f49] focus:ring-3 focus:ring-[#2f5f49]/15"
              >
                <option value="">Semua Kategori</option>
                {categoryOptions.map((category) => (
                  <option key={category.name} value={category.name}>
                    {category.name}
                  </option>
                ))}
              </select>
            ) : null}
          </div>
        ) : null}

        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 items-center gap-2.5 rounded-xl border border-[#e2dac9] bg-[#efeadf] py-1.5 pr-4 pl-1.5">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#3a5a4a] to-[#2f4b3d] text-[#e8cb8d]">
              <Package className="size-4" />
            </span>
            <p className="text-sm text-[#5b6f63]">
              Menampilkan{' '}
              <span className="rounded-md bg-[#2f5f49]/10 px-1.5 py-0.5 font-bold text-[#2f5b49]">
                {productCount}
              </span>{' '}
              Produk
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-[#68746a]">
              <ArrowUpDown className="size-3.5" />
              Urutkan
            </span>
            <div className="flex w-full flex-wrap items-center gap-1 rounded-xl border border-[#e2dac9] bg-[#efeadf] p-1 sm:w-auto">
              {sortOptions.map((option) => {
                const Icon = SORT_ICONS[option.value];
                const isActive = activeSort === option.value;
                return (
                  <Button
                    key={option.value}
                    type="button"
                    size="sm"
                    variant="ghost"
                    className={cn(
                      'h-7 gap-1.5 rounded-lg px-3 text-xs font-semibold transition-all duration-200 active:scale-95',
                      isActive
                        ? 'bg-gradient-to-r from-[#2f5f49] to-[#3f7359] text-[#edf3eb] shadow-[0_6px_14px_-8px_rgba(47,95,73,0.8)] hover:text-[#edf3eb]'
                        : 'text-[#5d6f62] hover:bg-[#e3dccd] hover:text-[#3f5b4c]',
                    )}
                    onClick={() => onSortChange(option.value)}
                  >
                    <Icon className="size-3.5" />
                    {option.label}
                  </Button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
