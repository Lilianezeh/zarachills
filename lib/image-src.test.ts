import assert from "node:assert/strict";
import { test } from "node:test";
import { canOptimizeImage } from "./image-src.ts";

const SB = "https://abc.supabase.co";

test("our own files and public Supabase Storage files are optimised", () => {
  assert.ok(canOptimizeImage("/images/hero.webp", SB));
  assert.ok(canOptimizeImage(`${SB}/storage/v1/object/public/product-images/a.png`, SB));
});

test("anything else is shown as is, because next/image would reject it", () => {
  for (const src of ["https://example.com/a.png", "//example.com/a.png", "/images/a.png?v=2", "data:image/png;base64,AA", `${SB}/storage/v1/object/sign/x.png`]) {
    assert.ok(!canOptimizeImage(src, SB), src);
  }
  assert.ok(!canOptimizeImage(`${SB}/storage/v1/object/public/a.png`, undefined));
});
