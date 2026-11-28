# AcessoWeb

O AcessoWeb é um portal educativo de acessibilidade digital desenvolvido para o Trabalho de Conclusão de Curso em Sistemas de Informação do Centro Universitário do Espírito Santo (UNESC). O Laboratório permite experimentar recursos de acessibilidade em tarefas do cotidiano, como comentar uma publicação, acompanhar uma aula, escolher um produto ou agendar um atendimento.

## Como experimentar

Abra o **Laboratório**, escolha um ambiente e procure o botão **Acessibilidade** no topo da página. Uma forma de começar é entrar no AcessoServiços, percorrer o formulário com Tab e tentar confirmar um agendamento fictício com um campo vazio. Observe para onde vai o foco e como a página indica o que precisa ser corrigido.

| Ambiente | O que experimentar |
| --- | --- |
| AcessoSocial | Explorar descrições de imagens, curtir publicações e adicionar comentários fictícios. |
| AcessoEdu | Ler ou ouvir uma aula, consultar sua transcrição e responder a uma questão. |
| AcessoShop | Buscar e filtrar produtos, alterar quantidades e acompanhar o total do carrinho. |
| AcessoServiços | Preencher um formulário por teclado, corrigir erros e conferir a confirmação de um agendamento simulado. |

## Ferramentas de acessibilidade

O painel oferece ampliação de texto de 100% a 200%, alto contraste, destaque de links, ajuste de espaçamento e redução de movimento. Pode ser aberto pelo teclado e fechado com Escape. Ao fechar, o foco retorna ao botão que abriu o painel.

A leitura por voz permite ouvir a página ou um trecho selecionado, ajustar a velocidade, pausar, continuar e parar. A disponibilidade de vozes em português depende do navegador e do dispositivo. A integração com o VLibras é opcional e requer conexão com a internet.

## Como executar localmente

1. Instale o PHP. A versão utilizada nos testes do projeto foi a 8.4.
2. Baixe ou clone o repositório e abra um terminal na pasta que contém o arquivo `index.php`.
3. Inicie o servidor de desenvolvimento com o comando abaixo.

```sh
php -S 127.0.0.1:8000
```

Abra [o AcessoWeb local](http://127.0.0.1:8000) no navegador. Para encerrar o servidor, pressione Ctrl+C. O projeto dispensa banco de dados, Composer e npm.

## Organização do código

| Arquivo ou pasta | Responsabilidade |
| --- | --- |
| `index.php` | Recebe a solicitação, identifica a página e monta o HTML com o cabeçalho e a navegação compartilhados. |
| `views/` | Contém os modelos das páginas e o painel global de acessibilidade. |
| `conteudo.json` | Reúne as publicações, aulas e produtos utilizados nas simulações. |
| `assets/acessibilidade.js` | Controla as preferências, a leitura por voz e a ativação do VLibras. |
| `assets/atividades.js` | Implementa as interações dos ambientes, incluindo comentários, exercícios, carrinho e validação de formulários. |
| `assets/*.css` | Define a apresentação visual, o layout responsivo e os estilos de acessibilidade. |

O PHP gera as páginas no servidor. As atividades são executadas por JavaScript no navegador. As preferências do painel ficam no armazenamento local do navegador. Comentários, respostas, compras e agendamentos são demonstrativos e são reiniciados ao recarregar a página.

## Escopo da validação

O projeto passou por verificações automatizadas de navegação por teclado, gerenciamento de foco, ampliação de texto e tarefas dos quatro ambientes. A interpretação dos resultados deve considerar os navegadores e cenários testados. A experiência com NVDA, TalkBack e pessoas com deficiência permanece como etapa de validação.
