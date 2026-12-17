/** Customer-facing order status text and tracker positions (pure, unit-tested). */
export type OrderStatus = "pending" | "processing" | "delivered" | "cancelled";

/** "1001", "zc-1001" and "#ZC1001" all mean ZC-1001. */
export function normalizeOrderNumber(raw: string): string {
  const s = raw.toUpperCase().replace(/[\s#]/g, "");
  const match = /^(?:ZC-?)?(\d+)$/.exec(s);
  return match ? `ZC-${match[1]}` : s;
}

/** How many of Confirmed / Processing / Delivered are lit, and how far the green line runs. */
export function trackerProgress(status: Exclude<OrderStatus, "cancelled">): { done: number; width: string } {
  if (status === "delivered") return { done: 3, width: "100%" };
  if (status === "processing") return { done: 2, width: "66%" };
  return { done: 1, width: "33%" };
}

/** Used by the status email and the admin's "Message on WhatsApp" button. */
export function statusMessage(order: {
  status: OrderStatus;
  customer_name: string;
  order_number: string;
  delivery_type: string;
}): string {
  const text: Record<OrderStatus, string> = {
    pending: "has been received and is waiting to be processed",
    processing: "is now being prepared",
    delivered: order.delivery_type === "pickup" ? "has been collected" : "has been delivered",
    cancelled: "has been cancelled",
  };
  return `Hello ${order.customer_name}, your Zarachills order ${order.order_number} ${text[order.status]}. If you have any questions, please contact us. Thank you!`;
}
