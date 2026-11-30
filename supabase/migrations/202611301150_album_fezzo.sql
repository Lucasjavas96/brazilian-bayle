-- Álbum: entra a figurinha do Fezzo (BRA 98, Comum, OVR 66). Michael Bibi (Épica, OVR 84) e Mau P (Rara, OVR 80) já estão nessas raridades.
begin;
insert into brb_private.album_catalog(slug,card) values
('fezzo','{"slug":"fezzo","nome":"Fezzo","num":"BRA 98","flag":"br","paisNome":"Brasil","genero":"Tech House","tag":"HOUSE","bpm":"124–128","rank":"CENA BR","foto":"/assets/album/fotos/fezzo.webp","pos":"center 25%","zoom":"","origin":"","texto":"Dupla de Curitiba de tech house e minimal, com Danger, em parceria com Gabss, pela DRT Records.","faixa":"Danger","ovr":66,"attrs":{"SOM":69,"HAR":65,"ENE":65,"SOF":65,"HYP":59,"LEG":72},"cls":"comum","rar":"Comum"}'::jsonb)
on conflict (slug) do update set card=excluded.card;
commit;