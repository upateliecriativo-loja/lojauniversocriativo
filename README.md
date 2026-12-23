# Universo Particular — Loja de fotos e lembranças personalizadas

Loja online de produtos personalizados com fotos: polaroides, fotos Instax,
imãs, marcadores de página (tradicional e magnético), tiras de fotos e mini
posters.

## Stack

- **Next.js 16** (App Router) + TypeScript + Tailwind CSS v4
- **Prisma 6** + **PostgreSQL** (Supabase, região São Paulo — `sa-east-1`)
- **Supabase Storage** para as fotos enviadas pelos clientes (bucket `uploads`, público)
- Login do admin simples, por cookie assinado (sem banco de usuários ainda)

## Variáveis de ambiente (`.env`)

| Variável | Onde pegar |
|---|---|
| `DATABASE_URL` | Supabase → botão **Connect** → aba Prisma/ORMs → "Transaction pooler" (porta 6543) |
| `DIRECT_URL` | Mesmo lugar → "Direct connection" (porta 5432) — usada só para migrações |
| `SUPABASE_URL` | Project Settings → API → Project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Project Settings → API → chave **secret** (`sb_secret_...`) — nunca expor no cliente |
| `ADMIN_USERNAME` / `ADMIN_PASSWORD` | Login do painel `/admin` |
| `ADMIN_AUTH_SECRET` | Qualquer string aleatória, usada para assinar o cookie de sessão do admin |

Essas mesmas variáveis precisam estar configuradas em **Vercel → Project
Settings → Environment Variables** para o deploy funcionar.

## Como rodar localmente

```bash
npm install
npm run db:seed          # popula categorias, produtos, kit de exemplo e configurações
npm run setup:storage    # cria o bucket "uploads" no Supabase Storage (só precisa rodar uma vez)
npm run dev
```

Acesse:
- `http://localhost:3000` — loja
- `http://localhost:3000/admin` — painel administrativo (login: `ADMIN_USERNAME`/`ADMIN_PASSWORD` do `.env`)
- `http://localhost:3000/conta` — área do cliente (ainda sem login de cliente)

Outros comandos úteis:
- `npm run db:studio` — interface visual do banco (Prisma Studio)
- `npx prisma db push` — aplica alterações do `prisma/schema.prisma` ao banco

> Nota sobre migrações: por enquanto o schema é sincronizado com `prisma db
> push` (sem histórico de migrations versionado). Isso é comum em projetos
> em fase inicial; quando o schema estabilizar, vale trocar para `prisma
> migrate dev` com um histórico de migrations de verdade.

## Deploy (Vercel)

- `vercel.json` já fixa a região das funções em `gru1` (São Paulo), para
  ficar perto do banco no Supabase (`sa-east-1`) e evitar latência.
- Configure as variáveis de ambiente da tabela acima no painel da Vercel.
- O `postinstall` do `package.json` roda `prisma generate` automaticamente
  a cada deploy.

## O que já está pronto

- **Catálogo**: categorias, produtos com variações (tamanho/kit), fotos de
  vitrine (em carrossel, com setas e miniaturas) e "modelos prontos" que o
  cliente pode escolher
- **Personalização**: cliente envia a própria foto (upload em boa qualidade,
  até 20MB, direto para o Supabase Storage) ou escolhe um modelo pronto
- **Carrinho**: client-side (localStorage), com variações e preview da
  personalização escolhida
- **Kits com desconto**: regras de desconto reutilizáveis (percentual, valor
  fixo ou preço fechado) aplicadas a combinações de produtos
- **Admin**: login simples, CRUD de produtos (upload de imagens e variações),
  categorias, kits, regras de desconto e configurações gerais da página
  (logo, banner, cores, contato) — tudo com sidebar e navegação dedicada
- **Características físicas do produto** (peso, dimensões, tipo de
  embalagem) já estão no modelo de dados, prontas para o cálculo de frete

## Próximos passos (ainda não implementados)

1. **Autenticação de cliente**: login de verdade (conta, pedidos, endereços)
2. **Pagamento**: integração com Stripe (pendente CNPJ do lado do negócio)
3. **Frete**: cálculo via API dos Correios, usando peso e dimensões já
   cadastrados em cada produto
