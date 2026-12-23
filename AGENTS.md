# AGENTS.md

## Colaboração com Fe

- Responda em português brasileiro. Pode chamar Fernando de Fe.
- Leia o README, o código relacionado e o estado do Git antes de editar. Preserve alterações que já estavam no workspace e siga os padrões existentes.
- Em pedidos de análise ou explicação, deixe os arquivos intactos. Para correções, investigue a causa, implemente a mudança solicitada, valide o resultado e informe o que foi verificado.
- Resolva detalhes pequenos seguindo o código existente. Consulte Fe quando a decisão mudar o comportamento esperado, a direção visual ou uma informação profissional.

## Estrutura do portfólio

O site usa React, TypeScript, Vite e Three.js. Consulte o README para instalação, comandos e créditos.

| Arquivo | Responsabilidade |
| --- | --- |
| `src/main.tsx` | Abertura, navegação e inicialização da experiência |
| `src/journey.ts` | Poses e transições ligadas à rolagem |
| `src/studio.ts` | Cena 3D, materiais, luzes, câmera e rotação manual |
| `src/Projects.tsx` | Estudos de caso e demonstrações |
| `src/Story.tsx` | Trajetória, experiência, tecnologias e contato |
| `src/style.css` | Composição, identidade visual e responsividade |
| `public/` e `scripts/blender-car-details.py` | Recursos estáticos e preparação dos detalhes da Porsche |

## Conteúdo e direção visual

- Preserve a identidade F3rCar, com base escura, roxo presente e composição editorial. Use a Porsche como parte da transição entre capítulos e mantenha a navegação para projetos e contato acessível.
- Ao editar estudos de caso, mantenha clara a participação de Fe, as decisões da equipe e os resultados demonstrados. Confirme fatos novos com Fe ou com os materiais autorizados. Identifique simulações e dados de exemplo.
- Use capturas autênticas dos projetos e mantenha as atribuições de modelos, áudio e demais recursos. Confira os links públicos e as chamadas para interação ao ajustar textos.
- Para uma nova direção criativa, combine a proposta com Fe antes de implementar. A skill opcional `$portfolio-cinematografico` contém o processo de entrevista, prototipagem e validação visual.

## Comportamento e validação

- A Porsche aponta para a direita na abertura, passa pela vista frontal durante a rolagem e termina à esquerda em “Sobre mim”. Preserve a rotação em 360° por arraste, botões ou teclado na abertura, além da rolagem nativa no celular.
- Em mudanças no 3D, confira os modelos desktop e móvel, a versão estática e o modo de movimento reduzido. Faça backup dos modelos originais antes de editar binários. Para ajustes visuais, compare no Chrome os ângulos relevantes e procure artefatos nas lentes, nas rodas e nas sombras.
- Ao alterar a navegação ou a rolagem, teste desktop e largura de celular. Verifique a abertura, pontos intermediários, a chegada por rolagem, o atalho para a seção e a volta ao topo. Em mudanças de texto ou projeto, confira a seção afetada na página.
- Para validar alterações de código, use `npm run build`, que roda TypeScript e Vite. No Windows, `npm.cmd` funciona quando a política do PowerShell bloqueia `npm.ps1`. Para validar a interação, rode `npm run dev` e use o endereço exibido no terminal.

## GitHub e Vercel

- Publique somente as alterações solicitadas. Antes do push, confira os arquivos do commit e o remoto `F3rCar/f3rcar-portfolio`.
- Considere que o envio para `main` pode disparar publicação automática na Vercel. Quando Fe pedir deploy, confira se o commit publicado corresponde à versão enviada e se o domínio `f3rcar-portfolio.vercel.app` serve a versão esperada.
