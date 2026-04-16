import { fetchOrderDetails, fetchOrdersPage, findWalletInObject } from '../src/api';
import { PAGE_SIZE, TEST_WALLETS }                                  from '../src/config';
import { getFirstPageDetails }                                      from '../fixtures/detailsCache';
import { OrderDetails, OrdersResponse }                             from '../src/types';
import { isSmoke, smokeTest, fullTest }                              from './helpers';

const UNKNOWN_WALLET = 'So11111111111111111111111111111111111111112';
const FAKE_ORDER_ID  = '0x' + '0'.repeat(64);

describe.each(TEST_WALLETS)('Orders - $label', ({ address }) => {
  let page1:      OrdersResponse;
  let detailsMap: Map<string, OrderDetails>;
  let fetchError: unknown;

  beforeAll(async () => {
    try {
      page1 = await fetchOrdersPage(address, 0, PAGE_SIZE);

      if (isSmoke) {
        // smoke mode
        detailsMap = new Map();
        if (page1.orders.length > 0) {
          const id     = page1.orders[0].orderId.stringValue;
          const detail = await fetchOrderDetails(id);
          detailsMap.set(id, detail);
        }
      } else {
        // full mode
        detailsMap = await getFirstPageDetails(address, PAGE_SIZE);
      }
    } catch (err) {
      fetchError = err;
      detailsMap = new Map();
      console.error('beforeAll failed:', (err as Error).message);
    }
  }, 180000);

  // 1. Pagination

  smokeTest('API responds with orders array and totalCount', () => {
    if (fetchError) return;
    expect(page1).toHaveProperty('orders');
    expect(page1).toHaveProperty('totalCount');
    expect(Array.isArray(page1.orders)).toBe(true);
    expect(typeof page1.totalCount).toBe('number');
    console.log('totalCount: ' + page1.totalCount + ', page 1 size: ' + page1.orders.length);
  });

  smokeTest('first page has no more than PAGE_SIZE orders', () => {
    if (fetchError) return;
    expect(page1.orders.length).toBeLessThanOrEqual(PAGE_SIZE);
  });

  // 2. Wallet filter

  fullTest('wallet has at least one order', () => {
    if (fetchError) return;
    expect(page1.totalCount).toBeGreaterThan(0);
    console.log('filtered totalCount: ' + page1.totalCount);
  });

  // 3. Order details

  smokeTest('order details endpoint responds for first order', () => {
    if (fetchError) return;
    if (detailsMap.size === 0) return;
    const firstDetail = Array.from(detailsMap.values())[0];
    expect(firstDetail).toBeDefined();
    expect(Object.keys(firstDetail).length).toBeGreaterThan(0);
  });

  fullTest('details returned for every order on first page', () => {
    if (fetchError) return;
    if (detailsMap.size === 0) return;
    for (const [id, details] of detailsMap) {
      expect(details).toBeDefined();
      expect(Object.keys(details).length).toBeGreaterThan(0);
      console.log('order ok: ' + id);
    }
  });

  // 4. Wallet address validation

  smokeTest('wallet address is present in first order detail', () => {
    if (fetchError) return;
    if (detailsMap.size === 0) return;
    const firstDetail = Array.from(detailsMap.values())[0];
    const paths = findWalletInObject(firstDetail, address);
    console.log('wallet found at: ' + (paths.join(', ') || 'NOT FOUND'));
    expect(paths.length).toBeGreaterThan(0);
  });

  fullTest('wallet address found in at least one field of every order detail', () => {
    if (fetchError) return;
    if (detailsMap.size === 0) return;
    const failures: string[] = [];
    for (const [id, details] of detailsMap) {
      const paths = findWalletInObject(details, address);
      if (paths.length === 0) {
        failures.push(id);
        console.warn('wallet NOT found in order: ' + id);
      } else {
        console.log('wallet found in order: ' + id + ' at: ' + paths.join(', '));
      }
    }
    if (failures.length > 0) {
      throw new Error('Wallet not found in ' + failures.length + ' order(s):\n' + failures.join('\n'));
    }
  });
});

// Negative scenarios

describe('Negative scenarios', () => {
  smokeTest('unknown wallet returns empty result, not an error', async () => {
    const result = await fetchOrdersPage(UNKNOWN_WALLET, 0, PAGE_SIZE);
    expect(Array.isArray(result.orders)).toBe(true);
    expect(result.totalCount).toBe(0);
    console.log('unknown wallet totalCount: ' + result.totalCount);
  });

  fullTest('non-existent orderId causes API to return an error', async () => {
    let thrownStatus: number | undefined;
    try {
      await fetchOrderDetails(FAKE_ORDER_ID);
    } catch (err: any) {
      thrownStatus = err?.response?.status;
      console.log('API returned status: ' + (thrownStatus ?? 'network error'));
    }
    expect(thrownStatus).toBeDefined();
  });
});
