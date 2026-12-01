-- Promoções da loja (2ª camiseta com 50%, 3 por R$ 349,90): o pedido guarda o desconto
-- e o total passa a ser produtos - desconto + frete.
alter table public.brb_shop_orders add column if not exists discount_cents integer not null default 0 check (discount_cents >= 0);
do $$
declare c text;
begin
  for c in select conname from pg_constraint
    where conrelid = 'public.brb_shop_orders'::regclass and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%total_cents = (subtotal_cents + shipping_cents)%'
  loop
    execute format('alter table public.brb_shop_orders drop constraint %I', c);
  end loop;
end $$;
alter table public.brb_shop_orders add constraint brb_shop_orders_total_check
  check (discount_cents <= subtotal_cents and total_cents = subtotal_cents - discount_cents + shipping_cents);
