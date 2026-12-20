export const SITE = {
  url: 'https://xmatheus.dev',
  name: 'Matheus Felipe',
  title: 'Matheus Felipe · Full Stack Developer',
  titleTemplate: (title: string) => `${title} · Matheus Felipe`,
  description:
    'Site pessoal e blog de Matheus Felipe, desenvolvedor Full Stack especializado em JavaScript, React e Node.js',
  locale: 'pt_BR',
  lang: 'pt-BR',
  ogImage: { url: '/seo/og-image.png', width: 1200, height: 630 },
}

export const AUTHOR = {
  name: 'Matheus Felipe',
  fullName: 'Matheus Felipe Teodoro Correia',
  role: 'Full Stack Developer',
  bio: 'Mais um desenvolvedor com seu portfólio, seus projetos e posts... Sobre minha formação: me graduei em Ciência da Computação pela UFMT. No dia a dia construo aplicações web com JavaScript, React e Node.js. As vezes volto a mexer com Python, C e problemas de programação dinâmica. Aos finais de semana restauro meu Opala 1990, pelo menos ele só tem problemas e não bugs :)',
  github: 'https://github.com/xmatheus',
  instagram: 'https://www.instagram.com/matheus.ftc/',
  email: 'matheuscorreia559@gmail.com',
  dribbble: 'https://dribbble.com/xmatheus',
}

export const NAV_LINKS = [{ href: AUTHOR.github, label: 'github', external: true }]

export const PROJECTS = [
  {
    name: 'ibid',
    description: 'App de notas que organiza cada nota no projeto certo',
    href: 'https://github.com/xmatheus/ibid',
    image: '/content/projetos/ibid.webp',
    icon: '/content/projetos/ibid.svg',
  },
  {
    name: 'Dr. Leilão',
    description: 'Busca de imóveis de leilão da Caixa, com alertas por email',
    href: 'https://drleilao.com',
    image: '/content/projetos/dr-leilao.webp',
    icon: '/content/projetos/dr-leilao.svg',
  },
  {
    name: 'Barra Turismo',
    description: 'Guia de turismo de Barra do Garças, MT',
    href: 'https://barraturismo.com',
    image: '/content/projetos/barra-turismo.webp',
    icon: '/content/projetos/barra-turismo.svg',
  },
]
