---
title: 'De Next.js para Astro: o blog virou um caderno pixel'
author: 'Matheus Felipe'
summary: 'Seis meses depois de migrar para o Next.js 16, reescrevi o blog em Astro 7, coloquei em Cloudflare Workers e troquei o visual inteiro'
tags: 'Astro, Cloudflare Workers, Tailwind CSS, Migration'
createdAt: '2026-12-09'
---

## De novo?

Em março eu [reescrevi o blog de Next.js 12 para 16](/blog/redraw-do-blog-nextjs-16). Em setembro reescrevi de novo, agora em **Astro 7**, e mudei a hospedagem para **Cloudflare Workers**. Depois veio um layout novo, que chamei de "Caderno pixel".

O motivo é que o blog tem cinco posts em Markdown e nenhuma tela interativa. Mesmo assim, toda página carregava React, o runtime do App Router e o payload dos Server Components. O único código de cliente que eu tinha escrito era o botão de tema, o menu mobile e um componente que rodava o Prism no navegador para colorir os blocos de código.

Astro gera HTML e só envia JavaScript quando eu peço. Para um site que é texto, faz mais sentido.

## O que mudou na stack

| Antes | Depois |
|-------|--------|
| Next.js 16 (App Router) | Astro 7 (`output: 'static'`) |
| React 19 | Componentes `.astro`, sem framework no cliente |
| `gray-matter` + `remark` + `remark-html` | Content collections + `@astrojs/markdown-remark` |
| Prism no navegador (`useEffect`) | Prism no build (plugin rehype) |
| `lucide-react` | Removido |
| `@next/third-parties` (GA) | Duas tags `<script>` |
| `app/sitemap.ts`, `app/robots.ts`, `app/feed.xml/route.ts` | `pages/sitemap.xml.ts`, `pages/robots.txt.ts`, `pages/feed.xml.ts` |
| `@tailwindcss/postcss` | `@tailwindcss/vite` |

O `package.json` foi de 10 dependências e 7 de desenvolvimento para 5 e 9. Isso não quer dizer `node_modules` menor: o `package-lock.json` lista 265 pacotes na versão Next e 578 na versão Astro, por causa do `wrangler` e do `astro check`. O que diminuiu foi o que chega no navegador.

A migração em si não mexeu no design. O commit foi "mesmo visual, código reorganizado". O layout novo veio depois, e eu recomendo separar as duas coisas: quando algo quebra, dá para saber se foi o framework ou o CSS.

## Posts como content collection

No Next eu lia os arquivos com `fs`, passava no `gray-matter` e convertia com `remark`. No Astro isso é uma collection com schema:

```ts
const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    author: z.string(),
    summary: z.string(),
    tags: z.string().transform(tags => tags.split(',').map(t => t.trim())),
    createdAt: z.string(),
    updatedAt: z.string().optional(),
  }),
})
```

Os posts não mudaram uma linha. As tags continuam sendo uma string separada por vírgula no frontmatter e o schema transforma em array. Se eu esquecer um campo, o build falha, o que antes só aparecia como `undefined` na tela.

## Prism no build

No post anterior eu disse que da próxima vez usaria `shiki`. Não usei. O CSS de cores do Prism já estava pronto e eu queria que a migração não mudasse nada visualmente, então mantive o Prism e só mudei o lugar onde ele roda.

Antes era um componente `'use client'` que importava o Prism e 13 gramáticas dentro de um `useEffect` e chamava `Prism.highlightAll()`. O código aparecia sem cor e era pintado depois. Agora é um plugin rehype que roda durante o build:

```ts
export function rehypePrism() {
  return (tree: Root) => {
    visit(tree, 'element', (node, _index, parent) => {
      if (node.tagName !== 'code' || parent?.type !== 'element' || parent.tagName !== 'pre') return

      const lang = getLanguage(node)
      const grammar = lang ? Prism.languages[lang] : undefined
      if (!lang || !grammar) return

      const className = `language-${lang}`
      parent.properties.className = [className]
      node.properties.className = [className]
      const html = { type: 'raw', value: Prism.highlight(toString(node), grammar, lang) }
      node.children = [html as unknown as ElementContent]
    })
  }
}
```

Ele gera a mesma marcação que o `highlightAll()` gerava (`language-*` no `<pre>` e no `<code>`, com os `<span class="token">` dentro), então o CSS antigo serviu sem alteração. O highlight nativo do Astro fica desligado com `syntaxHighlight: false`.

Um segundo plugin, `rehype-post-html.ts`, substitui três `.replace()` com regex que eu aplicava no HTML final: `loading="lazy"` nas imagens e uma `div.table-wrapper` em volta das tabelas. Mexer na árvore é mais seguro do que casar tag com regex.

Um detalhe que me pegou: o Astro guarda o Markdown renderizado em cache. Depois de alterar um plugin, os posts continuam com o HTML antigo até apagar `node_modules/.astro`.

## Cloudflare Workers sem Worker

O site é 100% estático, então não uso adapter nem SSR. O Worker só serve a pasta `dist/`:

```json
{
  "name": "xmatheus-dev",
  "compatibility_date": "2026-09-01",
  "routes": [
    { "pattern": "xmatheus.dev", "custom_domain": true },
    { "pattern": "www.xmatheus.dev", "custom_domain": true }
  ],
  "assets": {
    "directory": "./dist",
    "html_handling": "drop-trailing-slash",
    "not_found_handling": "404-page"
  }
}
```

Esse é o `wrangler.jsonc` inteiro. Não tem código de Worker no repositório.

As URLs precisavam continuar iguais (`/blog/slug`, sem barra no final). No Astro isso é `trailingSlash: 'never'` com `build: { format: 'file' }`, que gera `blog/slug.html` em vez de `blog/slug/index.html`. O `html_handling` do lado da Cloudflare serve esse arquivo sem a extensão.

O deploy é automático: o Workers Builds roda `npm run build` e `npx wrangler deploy` a cada push na `master`. O Google Analytics só entra quando `PUBLIC_GA_ID` existe no build. A variável fica no `.env.production`, então o `npm run dev` não envia nada.

O blog não foi o único. Levei todos os meus side projects, como o Dr. Leilão e o Barra Turismo, para a Cloudflare com Astro. Com isso deixei de usar e de pagar a Vercel.

## Caderno pixel

Com a migração no ar, troquei o visual. O layout anterior era escuro e minimalista. O novo imita um caderno quadriculado com letra de videogame antigo.

O que entrou:

- **Fundo quadriculado**, feito com dois `linear-gradient` e `background-size: 24px 24px`. Nenhuma imagem.
- **Jersey 10** nos títulos e **JetBrains Mono** no texto, as duas do Google Fonts. A Satoshi, que eu servia do próprio repositório, saiu.
- **Cards com sombra dura**, sem blur:

```css
.sticker {
  background: #fff;
  border: 3px solid var(--color-ink);
  box-shadow: 6px 6px 0 var(--color-ink);
  transition: transform 0.08s steps(2), box-shadow 0.08s steps(2);
}

a.sticker:hover {
  box-shadow: 2px 2px 0 var(--color-ink);
  transform: translate(4px, 4px);
}
```

O `steps(2)` faz a transição acontecer em dois saltos em vez de deslizar. O card parece um botão sendo apertado.

- **Avatar em pixel art**. Recortei o fundo da minha foto com `rembg`, reduzi para 40×40 e limitei a 5 tons de cinza. O arquivo final é um PNG de 320×320 (cada pixel virou um bloco de 8×8) com 2,1 KB. Ele vai direto em `public/` com `image-rendering: pixelated`. Se passar pelo otimizador de imagens do Astro, o redimensionamento borra os pixels.

O que saiu:

- **Tema escuro.** Papel quadriculado é claro, e com um tema só eu não preciso definir cada cor duas vezes. Junto foram embora o botão de tema, o script que aplicava o tema antes do primeiro paint e o arquivo `theme.css`. Aquele truque do script bloqueante que expliquei no post anterior deixou de ser necessário.
- **Seção de projetos e rodapé.** A home agora é o título e a lista de posts. O rodapé tinha só o copyright e os links sociais.
- **Menu mobile.** O header ficou com um link só, o do GitHub. Não precisa de menu para um link.

Sem botão de tema e sem menu, sumiram os `<script>` que eu tinha escrito.

## Quanto ficou menor

Fiz o build das duas versões na minha máquina. A antiga em um `git worktree` do commit anterior à migração, com `next build`. A nova com `npm run build` no estado atual. Para cada página somei o tamanho dos arquivos `.js` que o HTML referencia em `<script src>`.

| | Next.js 16 | Astro 7 |
|---|---|---|
| HTML da home | 51.090 bytes | 7.925 bytes |
| HTML do post anterior | 45.770 bytes | 17.426 bytes |
| JS referenciado pela home | 659.201 bytes em 10 arquivos (197.225 com gzip) | 2.486 bytes em 1 arquivo (1.141 com gzip) |
| CSS | 27.829 bytes | 22.261 bytes |

Algumas ressalvas. A comparação da home mistura duas coisas, porque a home nova tem menos conteúdo (sem projetos e sem rodapé). A do post é mais justa, e ali o HTML novo já inclui o código colorido, que antes era montado no navegador. Os números de JS não contam o Google Analytics nem as gramáticas do Prism que a versão antiga baixava depois.

O arquivo de JS que sobrou é o script de prefetch do Astro (`prefetch: { prefetchAll: true }`), que carrega a próxima página quando o mouse passa em cima do link. Então não é zero JavaScript: é zero JavaScript de framework. Em produção ainda tem o Analytics.

## O que eu faria diferente

- **Ter ido de Astro em março.** A migração para o Next 16 serviu para aprender App Router, mas um site de cinco posts em Markdown não precisava de React no cliente.
- **Fontes locais.** Jersey 10 e JetBrains Mono vêm do Google Fonts, o que adiciona conexões com dois domínios externos. Servir do próprio Worker resolveria isso. Ficou para depois.

O código continua aberto: [github.com/xmatheus/blog](https://github.com/xmatheus/blog)
