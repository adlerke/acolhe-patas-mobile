# Operação Rocket

Programa de custo, regras de acesso, limite de taxa, LGPD, cookies e acessibilidade do Acolhe Patas (painel e aplicativo). Este arquivo é a cópia canônica do painel. A mesma versão está em `acolhe-patas/docs/operacao-rocket.md`.

Este documento descreve o que o código faz. Ele não é parecer jurídico e não impede processo. Antes de publicar nas lojas, um advogado precisa substituir o rascunho da política e dos termos, preencher o CNPJ e o endereço, e assinar o contrato com o Google (Firebase).

Versão dos documentos de aceite: `rascunho-2026-11-01`.

## O que foi feito

- Contadores do menu usam `count()` em vez de baixar as coleções da cidade.
- A rota de localização da área de trabalho lê ocorrências, denúncias e avistamentos uma vez.
- O mapa só pede de novo a cidade quando o ponto anda cerca de 100 m, com espera de 800 ms.
- Campanhas ativas no app filtram `cityId` + `published`. Sem cidade salva, a lista fica vazia.
- Capas de campanha no painel tentam reduzir para 1600 px em WebP. Se `sharp` não estiver disponível, a foto original segue.
- Fotos do app continuam com qualidade 0.7 do seletor. Reduzir a largura para 1280 px exige o módulo nativo `expo-image-manipulator` e um novo build. Não foi instalado nesta rodada para não quebrar o binário atual.
- Regras do Firestore deixam de tratar “qualquer conta logada” como leitor de ocorrências, avistamentos, atualizações e organizações.
- Limites de taxa no processo do Next.js, com resposta 429 e `Retry-After`.
- Login e cadastro do painel e do app só concluem com o aceite marcado. O aceite grava `legalAcceptedAt` e `legalDocumentVersion`.
- Páginas `/privacidade` e `/termos` são rascunho, no mesmo endereço que o texto definitivo vai ocupar.
- Rodapé do painel mostra “dados institucionais pendentes” enquanto nome jurídico, CNPJ e endereço estiverem vazios em `src/shared/company.ts`.
- Perfil do app tem “Sobre” e exclusão da própria conta de cidadão (anonimiza o perfil e apaga o usuário do Auth). A equipe do painel registra pedido; a exclusão não é automática.
- Textos alternativos nas fotos do painel e na capa de campanha do app.

## Custos de leitura

O painel lê pelo Admin SDK. O aplicativo lê o Firestore direto. Não há listeners `onSnapshot` relevantes. Não há cookie de analytics.

| Caso | Situação |
| --- | --- |
| Badges do menu | `count()` por cidade |
| Página de localização | uma lista de ocorrências, uma de denúncias, uma de avistamentos, reaproveitadas por 5 min |
| GPS no mapa | limiar de 0,001 grau e espera de 800 ms |
| Mapa e animais | as três listas da cidade ficam 5 min em memória. Status, assumir atendimento e denúncia feitos neste painel descartam o cache na hora. Registro feito no app por outra pessoa espera o prazo |
| Campanhas no app | consulta `cityId` + `published` |
| Fotos | capa do painel comprimida quando `sharp` existe; app ainda sem redimensionar |
| Pessoas | a agregação de contribuições continua lendo os registros. Fica para uma rodada seguinte |
| Auditoria e histórico operacional | sem política de retenção ainda |

Alertas de orçamento no Google Cloud e App Check ficam como portão de publicação. Não foram ligados nesta rodada.

## Matriz de regras (o “RLS” do Firestore)

O cidadão não tem `cityId` no token. A regra lê `users/{uid}.cityId`. A equipe usa `request.auth.token.cityId`. Campanha publicada continua pública. A coleção `dataRequests` não aceita escrita do cliente; o Admin SDK grava os pedidos.

| Coleção | Anônimo | Cidadão da cidade | Cidadão de outra cidade | Equipe da própria organização | Equipe de outra organização da mesma cidade |
| --- | --- | --- | --- | --- | --- |
| organizations | não | lê a da própria cidade | não | lê a própria e as da cidade | lê as da cidade |
| occurrences | não | lê e cria as da própria cidade; edita as suas | não lê | lê e opera as da cidade | lê as da cidade |
| sightings | não | lê e cria os da própria cidade | não lê | lê os da cidade | lê os da cidade |
| operationalUpdates | não | lê os da cidade | não lê | cria os da cidade | lê os da cidade |
| abuseReports | não | cria; lê os próprios | não lê os de outra cidade | lê e atualiza os da cidade | lê os da cidade |
| interventions | não | não | não | a equipe da cidade lê e escreve; o app só deixa a organização dona encerrar | a equipe da mesma cidade também passa na regra |
| campaigns | lê se `published` | lê publicadas; não gerencia | lê publicadas | gerencia as da organização | lê publicadas; não gerencia as de outra organização |
| users | não | lê e edita o próprio | lê e edita o próprio | lê e edita o próprio; gestão de equipe segue a regra de staff | idem |
| dataRequests | não | não | não | lê os da organização | não |
| auditEvents | não | não | não | lê os da organização | não |

Storage: `users/{uid}` e `organizations/{orgId}` só o dono escreve. Fotos de ocorrência, avistamento e denúncia usam o id do registro no caminho, então a regra não pode exigir `uid == id` (isso quebraria o upload). Qualquer conta autenticada que saiba o id ainda pode sobrescrever esses arquivos. É risco residual.

As regras e os índices foram publicados em 1º de novembro de 2026 no projeto `acolhe-patas`, a partir de `acolhe-patas-web`:

```bash
npx firebase-tools deploy --only firestore:rules,firestore:indexes
```

## Rotas do painel

O Admin SDK ignora as regras. Cada rota confere sessão, cidade e permissão de novo. Rotas públicas: login, criar conta, termos, privacidade, geo e redefinição de senha.

| Rota | Quem passa | Limite |
| --- | --- | --- |
| POST /api/auth/login | aceite dos termos; sessão depois | 10 / 15 min por IP |
| POST /api/auth/register | aceite dos termos | 5 / hora por IP |
| POST /api/auth/password-reset | e-mail válido; a resposta não diz se a conta existe | 5 / hora por IP |
| GET /api/geo/* | público | 60 / min por IP |
| POST ocorrências, denúncias, campanhas, ajustes | sessão e permissão | 30 / min por usuário |
| POST logos e capas | sessão e permissão | 10 / hora por usuário |
| POST /api/privacy/request | sessão | 5 / hora por usuário |

O mapa em memória não é compartilhado entre instâncias do Next.js. Várias réplicas multiplicam o limite. O aplicativo fala direto com o Firebase Auth: o limite do painel não cobre esse login. O app espera 3 segundos entre tentativas. A trava real no aparelho é App Check mais as regras, ainda não ativados.

## LGPD

Dados tratados: nome, e-mail, telefone, foto, cidade, GPS do registro, fotos de animais, denúncias, nome e contato do responsável da organização.

O cidadão pede exclusão no perfil. O perfil vira “Conta removida”, e-mail, telefone e foto saem, e o usuário do Auth é apagado. O `authorId` dos animais continua no registro anonimizado. Se o Firebase exigir login recente, a exclusão pede para entrar de novo.

Quem administra a organização não se apaga sozinho, para não trancar a equipe. O pedido fica em `dataRequests`.

O cookie de sessão é essencial: `httpOnly`, `sameSite=lax`, `secure` em produção, 14 dias. Não há cookie de publicidade nem de analytics, então não há banner. Se analytics entrar depois, o banner passa a ser obrigatório. A política rascunho já menciona o cookie de sessão.

`companyIdentityReady()` fica falso até `src/shared/company.ts` ter nome jurídico, CNPJ e endereço. Não inventar esses dados.

## Acessibilidade

Fotos do painel e a capa de campanha do app têm texto alternativo. O botão de sair do painel tem `aria-label`. O checkbox de termos tem papel de checkbox. Isso não é certificação WCAG nem da LBI.

## Riscos que ainda bloqueiam a publicação

- Política e termos são rascunho. Não publicar nas lojas com `rascunho-2026-11-01`.
- CNPJ, razão social e endereço estão vazios.
- Não há parecer, DPO nomeado nem contrato de operador com o Google.
- Não há verificação de idade. Menores podem criar conta.
- Foto e GPS podem identificar pessoa ou residência.
- Nome, telefone e endereço do responsável da organização aparecem para contas da mesma cidade.
- Arquivos de ocorrência, avistamento e denúncia podem ser sobrescritos por quem souber o id.
- Sem Admin SDK, o login de demonstração grava a sessão em JSON no cookie. Esse caminho não pode ir para produção.
- App Check e alertas de orçamento ainda não estão ligados.
- O limite de taxa não vale entre várias instâncias, nem para o Auth do aplicativo.
- As regras desta rodada foram publicadas no projeto `acolhe-patas` em 1º de novembro de 2026.
