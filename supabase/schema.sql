-- Para um projeto Supabase novo. Troque SEU-UUID pelo ID do usuário (Authentication > Users).
create table alunos (
  id uuid default gen_random_uuid() primary key,
  nome text not null,
  telefone text not null,
  modalidade text not null default 'Muay Thai',
  dia_vencimento integer not null check (dia_vencimento between 1 and 31),
  valor_mensalidade numeric(10,2) not null,
  ativo boolean default true not null,
  criado_em timestamptz default now() not null
);

create table pagamentos (
  id uuid default gen_random_uuid() primary key,
  aluno_id uuid references alunos(id) on delete cascade not null,
  mes_referencia text not null,
  data_pagamento date not null default current_date,
  valor_pago numeric(10,2) not null,
  criado_em timestamptz default now() not null,
  unique (aluno_id, mes_referencia)
);

create table configuracoes (
  id integer primary key default 1 check (id = 1),
  nome_academia text not null default 'Muay Thai',
  chave_pix text not null default '',
  banco_pix text not null default '',
  titular_pix text not null default '',
  mensagem_padrao text not null default 'Olá {nome}, passando para lembrar que sua mensalidade de {modalidade} (R$ {valor}) vence dia {vencimento}. Segue o Pix: {chave_pix} ({banco} - {titular}).'
);
insert into configuracoes (id) values (1) on conflict (id) do nothing;

grant usage on schema public to authenticated;
grant all on table alunos, pagamentos, configuracoes to authenticated;

alter table alunos enable row level security;
create policy "coach" on alunos for all to authenticated
  using (auth.uid() = 'SEU-UUID') with check (auth.uid() = 'SEU-UUID');

alter table pagamentos enable row level security;
create policy "coach" on pagamentos for all to authenticated
  using (auth.uid() = 'SEU-UUID') with check (auth.uid() = 'SEU-UUID');

alter table configuracoes enable row level security;
create policy "coach" on configuracoes for all to authenticated
  using (auth.uid() = 'SEU-UUID') with check (auth.uid() = 'SEU-UUID');

