import assert from "node:assert/strict";
import { test } from "node:test";
import { normalizeOrderNumber, statusMessage, trackerProgress } from "./order-status.ts";

test("order numbers are forgiving about case, spaces and a missing prefix", () => {
  assert.equal(normalizeOrderNumber(" zc-1001 "), "ZC-1001");
  assert.equal(normalizeOrderNumber("1001"), "ZC-1001");
  assert.equal(normalizeOrderNumber("#ZC1001"), "ZC-1001");
});

test("tracker steps follow the status", () => {
  assert.deepEqual(trackerProgress("pending"), { done: 1, width: "33%" });
  assert.deepEqual(trackerProgress("processing"), { done: 2, width: "66%" });
  assert.deepEqual(trackerProgress("delivered"), { done: 3, width: "100%" });
});

test("status message names the customer and order, and says collected for pickup", () => {
  const home = statusMessage({ status: "delivered", customer_name: "Ada Obi", order_number: "ZC-1001", delivery_type: "home" });
  assert.match(home, /^Hello Ada Obi, /);
  assert.match(home, /ZC-1001 has been delivered/);
  const pickup = statusMessage({ status: "delivered", customer_name: "Ada", order_number: "ZC-1002", delivery_type: "pickup" });
  assert.match(pickup, /ZC-1002 has been collected/);
});
