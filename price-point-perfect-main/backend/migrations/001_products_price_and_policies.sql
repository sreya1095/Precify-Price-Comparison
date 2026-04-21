-- Run once in Supabase SQL Editor (enables seed script + adds price column).

alter table public.products add column if not exists price numeric(10,2);

-- Backfill listing price from MRP when missing
update public.products set price = original_price where price is null;

alter table public.products alter column price set default 0;

-- Allow anon role to seed / reset demo data (tighten for production)
drop policy if exists "Allow anon insert products" on public.products;
create policy "Allow anon insert products"
on public.products
for insert
to anon
with check (true);

drop policy if exists "Allow anon delete products" on public.products;
create policy "Allow anon delete products"
on public.products
for delete
to anon
using (true);

drop policy if exists "Allow anon update products" on public.products;
create policy "Allow anon update products"
on public.products
for update
to anon
using (true)
with check (true);
