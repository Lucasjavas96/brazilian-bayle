-- Thay 08 is sold as four fixed garment/print combinations.
update public.brb_shop_products
set name='Thay 08 · Preta / Verde', active=true
where id='12-thay8';

insert into public.brb_shop_products(id,name,price_cents,sizes,active)
select v.id,v.name,base.price_cents,base.sizes,true
from (values
  ('12-thay8-preta-branca','Thay 08 · Preta / Branca'),
  ('12-thay8-off-white-preta','Thay 08 · Off-white / Preta'),
  ('12-thay8-grafite-branca','Thay 08 · Grafite / Branca')
) as v(id,name)
cross join public.brb_shop_products base
where base.id='12-thay8'
on conflict(id) do update set name=excluded.name, price_cents=excluded.price_cents, sizes=excluded.sizes, active=true;
