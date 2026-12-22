// Orders are saved in MongoDB (server/routes/orders.js). Prices are
// recalculated on the server from the database, never trusted from here.
import { api } from './api';

export function createOrder(items) {
  return api('/orders', {
    method: 'POST',
    body: { items: items.map((i) => ({ productId: i.product.id, ml: i.ml, quantity: i.quantity })) },
  });
}

export function getMyOrders() {
  return api('/orders/mine');
}
