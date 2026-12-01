insert into public.brb_shop_products(id,name,price_cents,sizes,active)
select '15-thay6-branca','Lost in the Groove - Estampa branca',price_cents,sizes,active
from public.brb_shop_products where id='15-thay6'
on conflict(id) do nothing;
