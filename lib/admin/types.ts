/** Row shapes the admin pages read (see supabase/schema.sql). */
export type AdminOrderItem = {
  id: string;
  name: string;
  unit_price: number;
  quantity: number;
  image_url: string | null;
};

export type AdminOrder = {
  id: string;
  order_number: string;
  user_id: string | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  delivery_type: "home" | "pickup";
  delivery_address: string | null;
  delivery_state: string | null;
  preferred_date: string | null;
  preferred_time: string | null;
  payment_method: "card" | "bank" | "cod";
  payment_status: "awaiting_payment" | "paid" | "failed" | "refunded";
  payment_ref: string | null;
  has_proof: boolean;
  promo_code: string | null;
  subtotal: number;
  discount: number;
  delivery_fee: number;
  total: number;
  status: "pending" | "processing" | "delivered" | "cancelled";
  notes: string | null;
  created_at: string;
  updated_at: string;
  items: AdminOrderItem[];
};

export const PAYMENT_METHOD_LABEL = { card: "Card (Paystack)", bank: "Bank transfer", cod: "Cash on delivery" } as const;
export const PAYMENT_STATUS_LABEL = {
  awaiting_payment: "Awaiting payment",
  paid: "Paid",
  failed: "Failed",
  refunded: "Refunded",
} as const;
