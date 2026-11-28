<dialog id="painel" aria-labelledby="titulo-painel">
<div class="panel-head"><h2 id="titulo-painel">Acessibilidade</h2><button id="fechar" autofocus>Fechar</button></div>
<p>As preferências visuais e a velocidade de leitura ficam neste navegador.</p>
<fieldset><legend>Aparência</legend><label for="tamanho">Tamanho do texto</label>
<div class="font-adjust"><button type="button" id="menor" aria-label="A− Diminuir o tamanho do texto">A−</button>
<output id="escala" for="tamanho"></output><button type="button" id="maior" aria-label="A+ Aumentar o tamanho do texto">A+</button></div>
<input id="tamanho" data-pref="size" type="range" min="100" max="200" step="10">
<?php foreach(['contrast'=>'Alto contraste · reforçar as cores','links'=>'Destacar links · sublinhar os destinos','spacing'=>'Espaçamento textual · afastar linhas e letras','motion'=>'Reduzir movimento · desativar animações'] as $key=>$label): ?>
<label><input type="checkbox" data-pref="<?= $key ?>"> <?= h($label) ?></label><?php endforeach ?></fieldset>
<fieldset><legend>Leitura por voz</legend><p>Recurso complementar a leitores de tela como NVDA e TalkBack. Para ouvir um trecho, selecione o texto antes de abrir o painel.</p>
<label>Velocidade <select data-pref="rate"><option value="0.75">0,75×</option><option value="1">1×</option><option value="1.25">1,25×</option><option value="1.5">1,5×</option></select></label>
<div class="controls"><button id="ler">Ler página</button><button id="trecho">Ler seleção</button><button id="pausa" disabled>Pausar</button><button id="parar" disabled>Parar</button></div><p id="fala-status" role="status"></p></fieldset>
<fieldset><legend>Tradução para Libras</legend><p>Ao ativar, o navegador se conecta ao serviço externo VLibras.</p><button id="libras">Ativar VLibras</button><p id="libras-status" role="status"></p></fieldset>
<button id="restaurar">Restaurar preferências</button><p id="preferencias-status" role="status"></p>
</dialog>

