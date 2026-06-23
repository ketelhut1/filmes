# Tião Filmes

App para descobrir filmes e séries nos streamings. **Banco de dados na nuvem**, acessível de **qualquer rede com internet**.

## Como funciona

```
Celular  →  API (Vercel)  →  Banco (Supabase)
                ↑
         Sync diário (Watchmode)
```

- **Sem TMDB** — catálogo próprio no banco de dados
- **Atualização automática** — cron diário busca novidades dos streamings
- **Qualquer rede** — 4G, Wi-Fi, não precisa do PC

## Configuração (uma vez)

### 1. Supabase (banco gratuito)

1. Crie projeto em [supabase.com](https://supabase.com)
2. SQL Editor → cole o conteúdo de `supabase/schema.sql` → Run
3. Copie URL e chaves em Settings → API

### 2. Watchmode (atualização do catálogo)

1. Chave gratuita em [watchmode.com/api](https://www.watchmode.com/api/)
2. Adicione no `.env.local`

### 3. Variáveis de ambiente

```bash
cp .env.example .env.local
```

Preencha todas as chaves.

### 4. Rodar localmente

```bash
npm install
npm run dev
```

### 5. Primeira sincronização do catálogo

```bash
curl -X POST http://localhost:3231/api/cron/sync -H "Authorization: Bearer SEU_CRON_SECRET"
```

### 6. Publicar na internet (acessar de qualquer rede)

Para usar no **4G**, **outra Wi‑Fi** ou **longe de casa**, publique na Vercel (grátis):

```bash
# 1. Login (uma vez)
npx vercel login

# 2. Publicar
npm run deploy
```

Ou manualmente em [vercel.com](https://vercel.com):
1. Suba o projeto no GitHub
2. Importe o repositório
3. Em **Settings → Environment Variables**, adicione:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `WATCHMODE_API_KEY`
   - `CRON_SECRET`
4. Deploy → você recebe uma URL tipo `https://filmes-hazel.vercel.app`

Essa URL funciona **em qualquer lugar com internet**. Compartilhe no celular ou escaneie o QR em **Instalar**.

> **Importante:** o endereço `192.168.x.x:3231` só funciona na mesma rede Wi‑Fi do seu PC.

## Acessar no celular

- **Rede local** (mesma Wi‑Fi): `http://SEU-IP:3231`
- **Qualquer rede** (4G, outra Wi‑Fi): use a URL da Vercel após o deploy

Abra no navegador e adicione à tela inicial (PWA).

## Streamings suportados

Netflix, Prime Video, Max, Disney+, Apple TV+, Paramount+, Globoplay, Star+

## Scripts

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Desenvolvimento local |
| `npm run build` | Build produção |
| `npm start` | Servidor produção |
| `npm run apk` | Gerar APK Android |
