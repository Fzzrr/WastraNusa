import { withApiPublic } from '@/lib/api-handler';
import { jsend } from '@/lib/jsend';
import { parseCatalogQuery, productService } from '@/services/product.service';
import { z } from 'zod';

const positiveInteger = z
  .string()
  .regex(/^\d+$/, 'Harus berupa bilangan bulat positif')
  .transform(Number)
  .pipe(z.number().int().min(1));

const catalogQuerySchema = z.object({
  q: z.string().trim().min(1, 'Pencarian tidak boleh kosong').optional(),
  urut: z.enum(['terbaru', 'nama']).optional(),
  page: positiveInteger.pipe(z.number().max(100)).optional(),
  limit: positiveInteger.pipe(z.number().max(50)).optional(),
});

export const GET = withApiPublic(async ({ req }) => {
  const searchParams = new URL(req.url).searchParams;
  const { urut } = catalogQuerySchema.parse({
    q: searchParams.get('q') ?? undefined,
    urut: searchParams.get('urut') ?? undefined,
    page: searchParams.get('page') ?? undefined,
    limit: searchParams.get('limit') ?? undefined,
  });

  const { page, limit, filters } = parseCatalogQuery(searchParams);
  if (urut) {
    filters.sortBy = urut === 'nama' ? 'name_asc' : 'newest';
  }

  const products = await productService.getProducts(page, limit, filters);
  return jsend.success(products);
});
