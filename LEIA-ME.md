# Thaine Nails — Landing page (Projeto Final)

## Como usar
1. Extraia o .zip e abra `index.html` no navegador (precisa de internet para GSAP e fontes do Google).
2. **Troque o WhatsApp e o Instagram** na linha `<body data-whatsapp="..." data-instagram="...">` do `index.html`
   (formato do WhatsApp: 55 + DDD + número, só dígitos. Ex.: `5511999999999`).
3. Confirme os serviços, textos e horários com a Thaine e ajuste o que não for verdade.
4. Para publicar de graça: Netlify Drop, GitHub Pages ou Vercel (arraste a pasta).

## Ficha do projeto (exigida pelo PDF)
- Eixo: Comércio e Empreendedorismo
- Necessidade: manicure autônoma precisa de presença digital para ser encontrada e receber agendamentos.
- Público-alvo: mulheres de 18 a 55 anos da região que buscam unhas bem feitas com agendamento prático pelo celular.
- Objetivo: gerar agendamentos pelo WhatsApp.

## Checklist dos requisitos
- Cabeçalho com identidade visual e navegação ✔
- Hero com título, proposta de valor e CTA ✔
- Seções: Serviços, Galeria, Como funciona, Sobre, Dúvidas, Agendamento (6) ✔
- Rodapé com informações ✔
- Responsivo (desktop e celular, menu hambúrguer) ✔
- Botões e links funcionais (âncoras, filtro, FAQ, formulário -> WhatsApp) ✔
- HTML5 semântico + CSS3 organizado (tokens, seções comentadas) ✔

## Roteiro de 5 minutos
1. **Projeto:** tema, necessidade, público, objetivo (ficha acima).
2. **UX/UI:** paleta berry/rosé/dourado (feminina e elegante); Playfair Display nos títulos (sofisticação) + Poppins no texto (legibilidade);
   hierarquia: hero -> serviços -> galeria -> passo a passo -> confiança -> dúvidas -> agendar; CTA verde/berry repetido e botão flutuante; contraste e foco visível.
3. **Demonstração:** role a página, use o filtro da galeria, abra o FAQ, preencha o formulário, mostre no celular (F12 -> modo dispositivo).
4. **IA:** diga qual ferramenta usou (Claude), o que pediu, **uma melhoria após a 1ª versão** (ex.: ajustar para 3 colunas, trocar a cor, ajustar o menu mobile)
   e **uma dificuldade resolvida** (ex.: número do WhatsApp, animações GSAP, responsividade).
5. **Aprendizados:** principal desafio e o que melhoraria (fotos reais dos trabalhos, depoimentos reais, domínio próprio).

## Melhorias futuras
- Trocar as ilustrações da galeria por fotos reais (com autorização das clientes).
- Adicionar depoimentos reais e endereço/mapa.

## Tecnologias
HTML5, CSS3 (variáveis, grid, flexbox), JavaScript (ES5+), GSAP + ScrollTrigger (CDN), IntersectionObserver, acessibilidade (skip-link, ARIA, prefers-reduced-motion).
