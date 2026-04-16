import axios, { AxiosInstance, AxiosError } from 'axios';
import { Order, OrderDetails, OrdersRequest, OrdersResponse } from './types';
import { BASE_URL } from './config';


const client: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  proxy: false,
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
});

const RETRYABLE_STATUSES = new Set([429, 503, 504]);

export async function withRetry<T>(
  fn: () => Promise<T>,
  attempts = 3,
): Promise<T> {
  let lastError: unknown;

  for (let i = 0; i < attempts; i++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;

      const status = (err as AxiosError)?.response?.status;
      const isRetryable = !status || RETRYABLE_STATUSES.has(status);

      if (!isRetryable || i === attempts - 1) throw err;

      const delayMs = 1000 * 2 ** i; // 1s, 2s, 4s
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }

  throw lastError;
}

// Fetches one page of orders for a given wallet address.
// skip - how many orders to skip (for pagination)
// take - how many orders to return
export async function fetchOrdersPage(
  walletAddress: string,
  skip: number,
  take: number,
): Promise<OrdersResponse> {
  const body: OrdersRequest = { skip, take };
  if (walletAddress) body.maker = walletAddress;

  const { data } = await withRetry(() =>
    client.post<OrdersResponse>('/api/Orders/filteredList', body),
  );
  return data;
}

// Fetches all pages of orders for a wallet and returns the full list.
// Stops when there are no more orders or after 1000 pages (safety limit).
export async function fetchAllOrders(
  walletAddress: string,
  pageSize: number,
): Promise<{ orders: Order[]; totalCount: number }> {
  const MAX_PAGES = 1000;
  const allOrders: Order[] = [];
  let skip = 0;
  let totalCount = 0;
  let page = 0;

  while (page < MAX_PAGES) {
    const result = await fetchOrdersPage(walletAddress, skip, pageSize);
    totalCount = result.totalCount;

    if (result.orders.length === 0) break;

    allOrders.push(...result.orders);
    skip += result.orders.length;
    page++;

    if (result.orders.length < pageSize) break; // last page (not full)
    if (allOrders.length >= totalCount) break;   // got everything
  }

  return { orders: allOrders, totalCount };
}

// Fetches details for a single order by its ID.
export async function fetchOrderDetails(orderId: string): Promise<OrderDetails> {
  const { data } = await withRetry(() =>
    client.get<OrderDetails>(`/api/Orders/${orderId}`),
  );
  return data;
}

// Searches for a wallet address in all fields of an order details object.
// Returns a list of field paths where the address was found (e.g. "makerSrc.stringValue").
// Works recursively through nested objects and arrays.
export function findWalletInObject(
  obj: unknown,
  wallet: string,
  path = '',
): string[] {
  if (obj === null || obj === undefined) return [];

  if (typeof obj === 'string') {
    return obj === wallet ? [path || 'root'] : [];
  }

  if (Array.isArray(obj)) {
    return obj.flatMap((item, i) =>
      findWalletInObject(item, wallet, `${path}[${i}]`),
    );
  }

  if (typeof obj === 'object') {
    return Object.entries(obj as Record<string, unknown>).flatMap(([key, val]) =>
      findWalletInObject(val, wallet, path ? `${path}.${key}` : key),
    );
  }

  return [];
}
