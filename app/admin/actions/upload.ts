"use server";

import { z } from "zod";
import { randomUUID } from "node:crypto";
import { type ActionResult, fail, ok } from "@/lib/admin/result";
import { IMAGE_TYPES, imageProblem } from "@/lib/admin/text";
import { adminAction } from "@/lib/server/admin-auth";

const BUCKET = "product-images";

export type ImageUpload = { path: string; token: string; publicUrl: string };

/**
 * Step 1 of an image upload: checks the caller is an admin and the file is a PNG/JPG/WebP of at
 * most 5 MB, then returns a one-time signed upload URL. The browser sends the bytes straight to
 * Supabase Storage (they never pass through a server action, whose body limit is 1 MB).
 */
export async function createImageUpload(input: { kind: string; type: string; size: number }): Promise<ActionResult<ImageUpload>> {
  const parsed = z
    .object({ kind: z.enum(["products", "bundles", "blog"]), type: z.string().max(60), size: z.number().int().nonnegative() })
    .safeParse(input);
  if (!parsed.success) return fail("Invalid upload.");
  const problem = imageProblem(parsed.data);
  if (problem) return fail(problem);

  return adminAction(async (db) => {
    const ext = IMAGE_TYPES[parsed.data.type as keyof typeof IMAGE_TYPES];
    const path = `${parsed.data.kind}/${randomUUID()}.${ext}`;
    const { data, error } = await db.storage.from(BUCKET).createSignedUploadUrl(path);
    if (error || !data) return fail(error?.message ?? "Could not start the upload.");
    const publicUrl = db.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
    return ok({ path, token: data.token, publicUrl });
  });
}
