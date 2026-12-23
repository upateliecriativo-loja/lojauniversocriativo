# Mementō — Loja de fotos e lembranças personalizadas

Loja online de produtos personalizados com fotos: polaroides, fotos Instax,
imãs, marcadores de página (tradicional e magnético), tiras de fotos e mini
posters.

## Stack

- **Next.js 16** (App Router) + TypeScript + Tailwind CSS v4
- **Prisma 6** como ORM, com SQLite no desenvolvimento local
  (migração para PostgreSQL/Supabase planejada antes do deploy)
- Upload de imagens salvo em `public/uploads` (local) — precisa migrar para
  um storage externo (Supabase Storage / S3) antes de ir para produção, já
  que o filesystem da Vercel é efêmero

## Como rodar localmente

```bash
npm install
npm run db:seed   # popula categorias, produtos, kit de exemplo e configurações
npm run dev
```

Acesse:
- `http://localhost:3000` — loja
- `http://localhost:3000/admin` — painel administrativo
- `http://localhost:3000/conta` — área do cliente (ainda sem login)

Outros comandos úteis:
- `npm run db:studio` — interface visual do banco de dados (Prisma Studio)
- `npx prisma migrate dev` — aplica alterações do schema (`prisma/schema.prisma`)

## O que já está pronto

- **Catálogo**: categorias, produtos com variações (tamanho/kit), fotos de
  vitrine e "modelos prontos" que o cliente pode escolher
- **Personalização**: cliente envia a própria foto (upload em boa qualidade,
  até 20MB) ou escolhe um modelo pronto, por produto
- **Carrinho**: client-side (localStorage), com variações e preview da
  personalização escolhida
- **Kits com desconto**: regras de desconto reutilizáveis (percentual, valor
  fixo ou preço fechado) aplicadas a combinações de produtos
- **Admin**: CRUD de produtos (com upload de imagens e variações), kits,
  regras de desconto e configurações gerais da página (logo, banner, cores,
  contato) — tudo com sidebar e navegação dedicada
- **Características físicas do produto** (peso, dimensões, tipo de
  embalagem) já estão no modelo de dados, prontas para o cálculo de frete

## Próximos passos (ainda não implementados)

1. **Banco de dados em produção**: trocar o `datasource` do Prisma de
   `sqlite` para `postgresql` e apontar para o Supabase (precisa das
   connection strings do projeto — a de pooler para `DATABASE_URL` e a
   direta para `DIRECT_URL`, por causa do pgbouncer)
2. **Upload de imagens em produção**: migrar de `public/uploads` (local)
   para o Supabase Storage, já que a Vercel não mantém arquivos gravados em
   disco entre deploys
3. **Autenticação**: login de cliente (conta, pedidos, endereços) e proteção
   das rotas `/admin` para administradores
4. **Pagamento**: integração com um gateway (Mercado Pago, Pagar.me, Stripe)
5. **Frete**: cálculo via API (Melhor Envio / Correios), usando peso e
   dimensões já cadastrados em cada produto
6. **Deploy**: Vercel, com variáveis de ambiente do Supabase configuradas
