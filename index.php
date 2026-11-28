<?php
declare(strict_types=1);
header('Content-Type: text/html; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: strict-origin-when-cross-origin');
$pages = ['inicio'=>'Início','sobre'=>'Sobre o AcessoWeb','recursos'=>'Recursos','demonstracoes'=>'Demonstrações','laboratorio'=>'Laboratório','social'=>'AcessoSocial','educacao'=>'AcessoEdu','loja'=>'AcessoShop','servicos'=>'AcessoServiços'];
$page = $_GET['p'] ?? 'inicio';
if (!is_string($page) || !isset($pages[$page])) {
    http_response_code(404);
    $page = '404';
}
$title = $pages[$page] ?? 'Página não encontrada';
function h(string $value): string { return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }
$data = json_decode(file_get_contents(__DIR__.'/conteudo.json'), true, 512, JSON_THROW_ON_ERROR);
$environments = ['social'=>'Explore publicações, comentários e descrições de imagens.', 'educacao'=>'Estude uma aula e confira sua resposta.', 'loja'=>'Pesquise produtos e monte um carrinho fictício.', 'servicos'=>'Experimente um agendamento por teclado.'];
?><!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="Portal educativo de acessibilidade digital da UNESC. Experimente recursos e quatro ambientes demonstrativos.">
<title><?= h($title) ?> | AcessoWeb</title>
<link rel="stylesheet" href="assets/original.css"><link rel="stylesheet" href="assets/portal.css?v=<?= substr(hash_file('sha256', __DIR__.'/assets/portal.css'), 0, 12) ?>">
<script defer src="assets/acessibilidade.js"></script><script defer src="assets/atividades.js"></script>
</head><body>
<a class="skip-link" href="#conteudo">Pular para o conteúdo principal</a>
<header class="mast"><div class="container"><a class="brand" href="?p=inicio"><span class="brand-mark" aria-hidden="true">A</span><span>Acesso<span class="brand-accent">Web</span></span></a>
<button class="access-key" id="abrir-painel" data-panel aria-haspopup="dialog" aria-controls="painel">
<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="4" r="2"/><path d="m3 8 9 2 9-2M12 10v4m0 0-5 7m5-7 5 7"/></svg>
<span>Acessibilidade</span></button></div></header>
<nav class="portal-nav" aria-label="Navegação principal">
  <div class="container"><ul>
    <?php foreach (['inicio','sobre','recursos','demonstracoes','laboratorio'] as $key): ?>
      <li><a href="?p=<?= $key ?>" <?= $page===$key?'aria-current="page"':'' ?>><?= $key==='sobre'?'Sobre':h($pages[$key]) ?></a></li>
    <?php endforeach ?>
  </ul></div>
</nav>
<noscript><p class="container">Ative o JavaScript para experimentar as atividades interativas, o painel e a leitura por voz.</p></noscript>
<main id="conteudo" tabindex="-1">
<?php if(isset($environments[$page])): ?><div class="container"><a href="?p=laboratorio">Voltar ao Laboratório</a></div><?php endif ?>
<?php if($page==='404'): ?><div class="container section"><h1>Página não encontrada</h1><a href="?p=inicio">Voltar ao início</a></div>
<?php else: require __DIR__.'/views/'.$page.'.php'; endif ?>
</main>
<footer class="site-footer"><div class="container"><strong>AcessoWeb</strong><p>Projeto acadêmico de Sistemas de Informação · UNESC</p><a href="https://www.w3.org/TR/WCAG22/">Consultar as WCAG 2.2</a></div></footer>
<?php require __DIR__.'/views/painel.php'; ?>
</body></html>

