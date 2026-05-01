export type OrderStatus = 'pending' | 'success' | 'failed';

export interface CreateOrderRequest {
  amount: number;
  customerName: string;
  email: string;
}

export interface LGPayOrderResponse {
  paymentUrl: string;
  orderId: string;
  transactionId?: string;
}

export interface Order {
  id: string;
  amount: number;
  status: OrderStatus;
  customer_name: string;
  email: string;
  transaction_id?: string;
  created_at: string;
}
