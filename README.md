# Acolhe Patas

Aplicativo mobile (Expo / React Native) para cidadãos registrarem animais em situação de vulnerabilidade, atualizarem avistamentos e acompanharem o histórico da ocorrência. O padrão local continua no Expo Go. Com `EXPO_PUBLIC_DATA_BACKEND=firebase`, o app usa o mesmo Firestore do painel web — e isso exige um development build, porque SMS e o SDK nativo não rodam no Expo Go.

> **Pré-requisito:** Node.js **≥ 20.19.4** (o Expo SDK 57 avisa se a versão for menor). Este repositório foi desenvolvido com Node 20.11.0, que ainda inicia o Metro, mas não é a versão suportada.

## Como executar

```bash
npm install
npx expo start
```

Depois escolha o alvo:

- `npx expo start --android` / `npx expo start --ios` — aparelho ou emulador
- `npx expo start --web` — navegador (geocodificação e alguns fluxos de câmera não estão disponíveis)

Outros comandos:

```bash
npx tsc --noEmit          # tipos
npx expo lint             # lint
npm test                  # Jest
npx expo-doctor           # diagnóstico do projeto
npx expo install --check  # versões compatíveis com o SDK
```

Use sempre `npx expo install <pacote>` para dependências nativas, não `npm add`.

Para o backend Firebase (SMS e Firestore), gere um development build e abra com o dev client. O Expo Go permanece no modo `mock`.

```bash
# .env
EXPO_PUBLIC_DATA_BACKEND=firebase

npx eas-cli@latest build --profile development --platform android
npx expo start --dev-client
```

Depois do primeiro APK Android, cadastre o SHA-1 e o SHA-256 desse keystore no app Android do Firebase e baixe o `google-services.json` de novo. Sem isso o SMS falha (`oauth_client` vazio). No console, ative Authentication (e-mail/senha e telefone), Firestore e Storage. SMS real exige o plano Blaze; números de teste dispensam o envio.

## Arquitetura

As telas não falam com armazenamento nem com um backend concreto. Elas chamam **casos de uso** em `src/domain`, que dependem de **contratos** (`AuthRepository`, `OccurrenceRepository`, `SightingRepository`, etc.).

| Camada | Onde | Responsabilidade |
| --- | --- | --- |
| Rotas | `src/app/` | Arquivos finos do Expo Router |
| Telas | `src/features/` | UI e orquestração |
| Domínio | `src/domain/` | Modelos, regras, validação Zod, casos de uso |
| Dados mock | `src/data/mock/` | Persistência local de demonstração |
| Infra | `src/infrastructure/` | Serviços, AsyncStorage, GPS, fotos |
| Tema | `src/shared/theme/` | Cores oficiais e tokens |

O ponto único que escolhe o backend é `createServices()` em `src/infrastructure/services/createServices.ts`.

## Dados mockados e persistência

- Um snapshot JSON é gravado no AsyncStorage na chave `acolhe-patas/mock-db` (schema versão 1).
- Na primeira abertura (ou se o snapshot estiver corrompido / com versão antiga), o app **recria** os registros de demonstração.
- Há latência simulada (~450 ms) e, no perfil, interruptores para falhar leituras, falhar gravações ou deixar a conexão lenta — para exercitar loading e erro.
- Fotos de demonstração usam o esquema `demo-asset://…` e são resolvidas em `PhotoView`. Fotos reais ficam só como URI local.
- O rascunho do cadastro vive **só na memória** enquanto o app está aberto.
- Tudo é local neste aparelho: não há sincronização entre usuários.

Conta de demonstração: **Ana (demonstração)** / `ana.demo@exemplo.com`. O ponto de referência dos registros fictícios é a região da Aclimação, São Paulo (`-23.5717, -46.6297`). Use coordenadas próximas a esse ponto na etapa de localização para ver correspondências.

Pessoas, organizações, animais e endereços dos dados seed são **fictícios** e estão rotulados como demonstração.

## Firebase

`createServices()` escolhe o backend por `EXPO_PUBLIC_DATA_BACKEND`. `mock` (padrão) usa AsyncStorage. `firebase` usa `@react-native-firebase` em `src/data/firebase/`.

- Login do cidadão: SMS. O atalho de demonstração só existe no mock.
- Ocorrências nascem com status `waiting_triage` e `cityId` `estancia-se` (raio de 45 km do centro de Estância). O app traduz esse status para os rótulos locais.
- Campanhas `published` dessa cidade aparecem no app. Mudanças de status feitas no kanban da web voltam na lista do autor.
- `google-services.json` e `GoogleService-Info.plist` ficam fora do git. A conta de serviço do Admin SDK não entra neste app.

Não altere regras de domínio (status operacional, matching, histórico append-only) nas telas: elas já passam pelos casos de uso.

## Regras de produto que o código garante

- Cidadão **não altera** o status operacional. Avistamentos só atualizam datas e, se for presença, o último local conhecido.
- Verificação de possíveis duplicidades **somente no fim** do cadastro. Quem decide é a pessoa (“Este é o mesmo animal” ou “Nenhum corresponde”).
- Tela de confirmação só aparece **depois** do repositório confirmar a gravação.
- “Não encontrado” **não** significa resgate, adoção ou atendimento.
- Distâncias e datas nunca são inventadas: sem coordenadas válidas, a distância fica `null`.

## Limitações conhecidas

- Não há autenticação segura; nenhum senha é pedida ou armazenada.
- URIs de foto do aparelho podem ser limpas pelo sistema operacional.
- Geocodificação de endereço não está disponível no web.
- O matching é uma heurística simples (espécie, cores, porte, pelagem, idade, coleira, proximidade ≤ 5 km). Não é IA.
- `observedAt` de um avistamento é sempre o instante do envio.
- Node abaixo de 20.19.4 gera aviso do Expo.
- Este repositório não inclui dashboard web, mapa, feed público, catálogo, push, adoção, denúncia de abuso nem integração Firebase real.
