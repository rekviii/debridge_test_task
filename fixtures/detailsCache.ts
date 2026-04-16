
import { fetchOrderDetails, fetchOrdersPage } from '../src/api';
import { OrderDetails } from '../src/types';

const cache = new Map<string, Map<string, OrderDetails>>();

export async function getFirstPageDetails(
  wallet: string,
  pageSize: number,
): Promise<Map<string, OrderDetails>> {
  if (cache.has(wallet)) return cache.get(wallet)!;

  const page = await fetchOrdersPage(wallet, 0, pageSize);
  const entries = await Promise.all(
    page.orders.map(async (order): Promise<[string, OrderDetails]> => {
      const id = order.orderId.stringValue;
      const details = await fetchOrderDetails(id);
      return [id, details];
    }),
  );

  const result = new Map(entries);
  cache.set(wallet, result);
  return result;
}


export function clearDetailsCache(): void {
  cache.clear();
}
