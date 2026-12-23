# F3rCar · Portfólio de Fernando Cardoso

Portfólio de Fernando de Carvalho Cardoso, com foco em desenvolvimento back-end, APIs REST e modelagem de dados. Uma Porsche 911 GT3 RS roxa em 3D acompanha a navegação e muda de ângulo conforme a rolagem.

[Acessar o portfólio](https://f3rcar-portfolio.vercel.app/) · [LinkedIn](https://www.linkedin.com/in/fercar/)

## Projetos em destaque

- **Portal do Patrimônio Cultural de Guarulhos** — estudo de caso sobre a separação entre disponibilidade para visitação, conservação e publicação. Inclui um simulador de visitação e um vídeo do painel administrativo. [Repositório do Portal](https://github.com/Rafa-A-Brito/portal-PrefGuarulhos)
- **Bovora** — sistema de gestão pecuária em desenvolvimento com Java, Spring Boot e PostgreSQL. O estudo de caso mostra como a modelagem separa o evento do parto do registro de cada bezerro.
- **Rastriva** — solução para identificar clientes em risco de abandono. O portfólio inclui capturas da aplicação e uma demonstração interativa. [Acessar o Rastriva](https://rastriva-web.onrender.com/)

## Tecnologias e estrutura

O site usa React, TypeScript e Vite. A cena 3D usa Three.js e modelos GLB. O carro pode ser girado por arraste, botões ou teclado na abertura. Quando o 3D está indisponível, o site exibe uma imagem do veículo. O áudio é opcional e a experiência respeita a preferência por movimento reduzido.

| Caminho | Responsabilidade |
| --- | --- |
| `src/main.tsx` | Abertura, navegação e inicialização da experiência |
| `src/journey.ts` e `src/studio.ts` | Poses ao rolar a página e renderização da Porsche |
| `src/Projects.tsx` e `src/Story.tsx` | Estudos de caso, trajetória e tecnologias |
| `public/` | Modelos, imagens, áudios e demais arquivos estáticos |
| `scripts/blender-car-details.py` | Preparação de detalhes do carro no Blender |

## Executar localmente

Use Node.js 24 e npm. O portfólio pode rodar localmente sem configurar variáveis de ambiente.

```bash
git clone https://github.com/F3rCar/f3rcar-portfolio.git
cd f3rcar-portfolio
npm ci
npm run dev
```

Abra o endereço indicado pelo Vite no terminal. Para gerar e testar a versão de produção, execute:

```bash
npm run build
npm run preview
```

A Vercel está integrada à branch `main`. A configuração em `vercel.json` instala as dependências com `npm ci` e publica o conteúdo gerado em `dist/`.

## Créditos

- Modelo [Porsche GT3 RS](https://sketchfab.com/3d-models/porsche-gt3-rs-e738eae819c34d19a31dd066c45e0f3d), de Black Snow, sob [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). O modelo teve geometria e texturas otimizadas e recebeu materiais e placa personalizados.
- [Áudio de aceleração da Porsche 911 GT3 RS](https://commons.wikimedia.org/wiki/File:Porsche_911_GT3_RS_-_engine_and_exhaust_sound_(YouTube_1t2wz1iLHJ4).opus), de Supercars67, sob [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). O trecho foi recortado, convertido e mixado com sons sintetizados.
