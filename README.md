# Portfólio | Sabrina Yokoyama

Site pessoal em português e inglês, com experiências profissionais, cases anonimizados, formação e projetos. Publicado em [sabrina-yokoyama.vercel.app](https://sabrina-yokoyama.vercel.app/).

## Tecnologias

Next.js, React, TypeScript, CSS, Framer Motion e Lucide React. As rotas são estáticas e as fotos usam `next/image`.

## Rodar localmente

É necessário Node.js 22 ou superior e npm.

```bash
npm install
npm run dev
```

Acesse `http://localhost:3000`. Para testar a versão de produção:

```bash
npm run build
npm run start
```

Para verificar o código:

```bash
npm run lint
npm run typecheck
npm run build
npm run test
```

Os testes de interface usam Playwright e iniciam o servidor na porta 4175. Se o Chromium não estiver instalado, execute `npx playwright install chromium`.

## Arquivos principais

- `src/content/data.ts`: experiências, cases, formação, projetos e links.
- `src/content/ui.ts`: textos da interface nos dois idiomas.
- `src/content/seo.ts`: títulos e descrições das páginas.
- `src/components/Site.tsx`: componentes das páginas.
- `src/app/globals.css`: estilos e temas.
- `public/images/`: fotos usadas no site.

## Atualizar o conteúdo

Os itens de `data.ts` têm versões `pt` e `en`. Em projetos, `appUrl` leva à aplicação e `repo` ao código no GitHub. Os cartões de cursos levam à seção de certificações do LinkedIn. Para adicionar um case, use um `slug` único; as rotas nos dois idiomas são geradas a partir dele.

As fotos ficam em `public/images/`. Após trocar um arquivo, confira o caminho correspondente em `data.ts`.

## Publicação

O branch `main` está conectado à Vercel. Cada push aciona uma nova implantação. Antes de publicar, rode o build e confira as páginas em português e inglês.

Os cases exibem dados anonimizados; estimativas e projeções estão identificadas no texto.
