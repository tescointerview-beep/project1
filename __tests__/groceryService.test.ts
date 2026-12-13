import { groceryService } from '../src/services';

describe('groceryService', () => {
  it('returns 8 grocery categories', async () => {
    const categories = await groceryService.getCategories();
    expect(categories).toHaveLength(8);
  });

  it('returns 50 grocery products', async () => {
    const products = await groceryService.getProducts();
    expect(products).toHaveLength(50);
  });

  it('filters products by category and search query', async () => {
    const produce = await groceryService.getProducts({
      categoryId: 'fruits-vegetables',
    });
    expect(produce.length).toBeGreaterThan(0);
    expect(produce.every(item => item.categoryId === 'fruits-vegetables')).toBe(
      true,
    );

    const avocadoResults = await groceryService.getProducts({
      search: 'avocado',
    });
    expect(avocadoResults.some(item => item.id === 'p2')).toBe(true);
  });

  it('sorts products by ascending price', async () => {
    const sorted = await groceryService.getProducts({ sortBy: 'price-asc' });
    for (let i = 1; i < sorted.length; i += 1) {
      expect(sorted[i].price).toBeGreaterThanOrEqual(sorted[i - 1].price);
    }
  });

  it('fetches a product by id and throws on unknown id', async () => {
    const product = await groceryService.getProductById('p1');
    expect(product.id).toBe('p1');

    await expect(groceryService.getProductById('missing-id')).rejects.toThrow();
  });
});
