-- Limit the payment-proofs bucket to images up to 10 MB (matches the checkout form).
-- Safe to re-run.
update storage.buckets
set file_size_limit = 10485760,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']
where id = 'payment-proofs';
