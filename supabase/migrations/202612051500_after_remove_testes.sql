-- Fase 1 do plano (05/12/2026): tira do "Onde é o after" os três anúncios de teste, com o ok do Lucas.
-- Não apaga: marca como 'removido', o mesmo que o botão do owner faz. Para voltar algum, basta pôr status='aberto'.
begin;
update brb_private.afters set status='removido'
 where id in ('7c3a2f9c-1d6b-4f49-85e3-a564d488662d',  -- "festa provada", conta claude_bayle_teste, data 05/10
              '20b17777-8716-4101-9c7d-dff2aad55a1b',  -- "after daora", conta claude_bayle_teste
              'e16a3553-816d-41ee-9cce-ac4543266892')  -- sem nome, conta lucasjavas (teste de 14/11)
   and status<>'removido';
commit;
