/** `stock` is null when stock is not tracked; 0 means the owner marked it "Out of stock" in the admin. */
export const isOutOfStock = (item: { stock?: number | null }): boolean => item.stock === 0;
