insert into public.brb_shop_products(id,name,price_cents,sizes,active)
select '16-thay9-branca','I Want Your Soul · Preta / Branca',price_cents,sizes,active
from public.brb_shop_products where id='16-thay9'
on conflict(id) do nothing;
