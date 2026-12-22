/* ===== utilidades ===== */
const $ = (s, r = document) => r.querySelector(s);
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const seguro = u => /^https?:\/\//i.test(u || '') ? u : null;
const BUCKET = 'portfolio';
const sb = (CONFIG.SUPABASE_URL && CONFIG.SUPABASE_ANON_KEY && window.supabase)
  ? window.supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY, { global: { fetch: (u, o) => fetch(u, { ...o, cache: 'no-store' }) } }) : null;
const urlPublica = caminho => sb.storage.from(BUCKET).getPublicUrl(caminho).data.publicUrl;

/* ===== tema de cores ===== */
const temaBtns = [...document.querySelectorAll('.temas button')];
function aplicarTema(t) {
  document.documentElement.dataset.tema = t;
  temaBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.t === t)));
  try { localStorage.setItem('tema', t); } catch (e) { /* sem armazenamento */ }
}
temaBtns.forEach(b => b.onclick = () => aplicarTema(b.dataset.t));
aplicarTema(document.documentElement.dataset.tema || 'escuro');

/* ===== menu lateral: destaca a seção visível ===== */
const links = [...document.querySelectorAll('.nav a')];
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) links.forEach(l => l.classList.toggle('on', l.getAttribute('href') === '#' + e.target.id));
}), { rootMargin: '-40% 0px -55% 0px' });
document.querySelectorAll('main section[id]').forEach(s => io.observe(s));

/* ===== terminal (re-desenhado quando o idioma muda) ===== */
let termId = 0;
async function desenharTerminal(animar) {
  const id = ++termId, T = $('#term'), cur = el('span', 'cursor'), sleep = ms => new Promise(r => setTimeout(r, ms));
  if (!T.dataset.pt) T.dataset.pt = T.getAttribute('aria-label');
  T.setAttribute('aria-label', tr('term_aria', T.dataset.pt)); T.replaceChildren();
  const anima = animar && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const linhas = [['$ whoami', 'cmd'], ['max ferreira da silva', 'out'], ['$ cat ' + tr('t_arq', 'funcao.txt'), 'cmd'],
    [tr('papel', 'Desenvolvedor Full Stack e Analista de Dados'), 'out'], ['$ ls stack/', 'cmd'],
    ['HTML  CSS  JavaScript  TypeScript  Node  SQL  Python', 'out'], ['$ echo $STATUS', 'cmd'], [tr('aberto_min', 'aberto a novas oportunidades'), 'out']];
  for (const [t, c] of linhas) {
    if (id !== termId) return;
    const d = el('div', c), tn = document.createTextNode(''); d.append(tn, cur); T.append(d);
    if (c === 'cmd' && anima) { for (const ch of t) { if (id !== termId) return; tn.data += ch; await sleep(32); } await sleep(160); } else tn.data = t;
  }
}

/* ===== foto de perfil: Supabase Storage, depois foto.jpg, depois iniciais ===== */
const fotoImg = $('#fotoImg'), fotoIni = $('#fotoIni');
function mostrarFoto(urls) {
  let i = 0;
  fotoImg.onload = () => { fotoImg.hidden = false; fotoIni.hidden = true; };
  fotoImg.onerror = () => { if (++i < urls.length) fotoImg.src = urls[i]; else { fotoImg.hidden = true; fotoIni.hidden = false; } };
  fotoImg.src = urls[0];
}
mostrarFoto([...(sb ? [urlPublica('foto.jpg') + '?v=' + Math.floor(Date.now() / 300000)] : []), 'foto.jpg']);

async function redimensionar(file, max = 600) {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise(r => c.toBlob(r, 'image/jpeg', .88));
}

/* ===== ocultar dados sensíveis (roda no navegador, antes de salvar e ao exibir) ===== */
const DOM = ['vercel.app', 'netlify.app', 'herokuapp.com', 'onrender.com', 'railway.app', 'web.app', 'firebaseapp.com', 'pages.dev', 'github.io', 'surge.sh', 'fly.dev', 'wuoolnerd.com.br', ...CONFIG.OCULTAR_DOMINIOS]
  .map(d => d.replace(/\./g, '\\.')).join('|');
const PADROES = [
  [/https?:\/\/[a-z0-9-]+\.supabase\.(?:co|in|net)[^\s'"`)<>]*/gi, '[URL-OCULTA]'],
  [new RegExp('(?<![\\w.-])(?:https?:\/\/)?(?:[\\w-]+\\.)*(?:' + DOM + ')[^\\s\'"`)<>]*', 'gi'), '[HOSPEDAGEM-OCULTA]'],
  [/eyJ[\w-]{8,}\.[\w-]{8,}\.[\w-]*/g, '[CHAVE-OCULTA]'],
  [/\bsb_(?:publishable|secret)_[\w-]+/g, '[CHAVE-OCULTA]'],
  [/\b(?:sk|pk|rk)_(?:live|test)_\w+/g, '[CHAVE-OCULTA]'],
  [/(["']?[\w.-]*(?:api[_-]?key|apikey|secret|token|password|senha|anon[_-]?key|service[_-]?role|authorization|bearer|supabase[_-]?(?:url|key))[\w.-]*["']?\s*[:=]\s*)(["'`])[^"'`\n]+\2/gi, (m, p, q) => p + q + '[OCULTO]' + q],
  [/(["'`])[A-Za-z0-9_\-+\/=]{40,}\1/g, '"[OCULTO]"']
];
function ocultar(t) {
  let n = 0;
  for (const [re, rep] of PADROES) t = t.replace(re, (...a) => { n++; return typeof rep === 'function' ? rep(...a) : rep; });
  return { texto: t, n };
}

/* ===== visor de código ===== */
const visor = $('#visor');
$('#visorFechar').onclick = () => visor.close();
visor.addEventListener('click', e => { if (e.target === visor) visor.close(); });
function mostrar(a, btn) {
  document.querySelectorAll('.arq.on').forEach(b => b.classList.remove('on'));
  btn.classList.add('on');
  const frag = document.createDocumentFragment();
  ocultar(a.c).texto.split('\n').forEach(l => frag.append(el('span', 'ln', l)));
  $('#visorCodigo').replaceChildren(frag); $('#visorCodigo').scrollTop = 0;
}
function abrirCodigo(titulo, arqs) {
  $('#visorTitulo').textContent = titulo;
  const lista = $('#visorLista'), vistas = new Set(), botoes = new Map(); lista.replaceChildren();
  const ord = arqs.slice().sort((a, b) => a.p.localeCompare(b.p));
  ord.forEach(a => {
    const ps = a.p.split('/');
    ps.slice(0, -1).forEach((nome, i) => {
      const pasta = ps.slice(0, i + 1).join('/');
      if (!vistas.has(pasta)) { vistas.add(pasta); const h = el('div', 'pasta', nome + '/'); h.style.paddingLeft = (10 + i * 12) + 'px'; lista.append(h); }
    });
    const b = el('button', 'arq', ps[ps.length - 1]); b.type = 'button'; b.style.paddingLeft = (10 + (ps.length - 1) * 12) + 'px';
    b.onclick = () => mostrar(a, b); lista.append(b); botoes.set(a, b);
  });
  const ini = ord.find(a => /(^|\/)index\.html$/i.test(a.p)) || ord[0];
  if (ini) mostrar(ini, botoes.get(ini)); else $('#visorCodigo').replaceChildren();
  visor.showModal();
}

/* ===== projetos ===== */
const PADRAO = [
  { slug: 'lista-presenca', titulo: 'Lista de Presença', descricao: 'Aplicação web full stack para cálculo de absenteísmo e avaliação de métricas operacionais (D-1) por equipe.', tecnologias: ['HTML', 'CSS', 'JavaScript', 'Supabase'], url_online: 'https://attendancelisttlp.vercel.app/', ordem: 1 },
  { slug: 'agrofrut', titulo: 'Agrofrut', descricao: 'Sistema de inventário (freelance) para controlar retirada, devolução e empréstimo de uniformes corporativos.', tecnologias: ['HTML', 'CSS', 'JavaScript', 'Supabase'], url_online: 'https://agrofrut-sooty.vercel.app/', ordem: 2 },
  { slug: 'wuool-nerd', titulo: 'Wuool Nerd', descricao: 'Portal de conteúdo pop com banco de dados em uso contínuo e integração com Google Ads.', tecnologias: ['HTML', 'CSS', 'JavaScript', 'Supabase'], url_online: 'http://www.wuoolnerd.com.br', ordem: 3 },
  { slug: 'bloco-de-notas', titulo: 'Bloco de Notas Online', descricao: 'Sistema corporativo com autenticação para compartilhar textos e mídias com segurança pela web.', tecnologias: ['HTML', 'CSS', 'JavaScript', 'SQL', 'Supabase'], url_online: 'https://notasnucleo.vercel.app/', ordem: 4 }
];
let PROJ = PADRAO.slice(), PROJ_NO_BANCO = false;

function cartao(p, temCodigo) {
  const c = el('article', 'cartao vidro');
  const tags = el('ul', 'tags'); (p.tecnologias || []).forEach(t => tags.append(el('li', null, t)));
  const acoes = el('div', 'acoes'), u = seguro(p.url_online);
  if (u) { const a = el('a', 'btn', tr('abrir_projeto', 'Abrir projeto')); a.href = u; a.target = '_blank'; a.rel = 'noopener'; acoes.append(a); }
  if (temCodigo) {
    const b = el('button', 'btn pri', tr('ver_codigo', 'Ver código')); b.type = 'button';
    b.onclick = async () => {
      b.disabled = true;
      try { const r = await sb.from('projetos_codigo').select('arquivos').eq('slug', p.slug).single(); if (r.error) throw r.error; abrirCodigo(p.titulo, r.data.arquivos); }
      catch (e) { b.textContent = tr('codigo_indisp', 'Código indisponível'); }
      b.disabled = false;
    };
    acoes.append(b);
  }
  if (document.body.dataset.modo === 'adm' && sb) {
    const inp = el('input'); inp.type = 'file'; inp.accept = '.zip,application/zip'; inp.hidden = true;
    const bt = el('button', 'btn', temCodigo ? 'Trocar código (.zip)' : 'Anexar código (.zip)'); bt.type = 'button'; bt.onclick = () => inp.click();
    inp.onchange = async () => {
      const f = inp.files[0], m = $('#projMsg'); if (!f) return;
      m.textContent = p.titulo + ': lendo o zip...';
      try {
        const z = await lerZip(f); m.textContent = p.titulo + ': salvando ' + z.arquivos.length + ' arquivos...';
        await salvarCodigo(p, z);
        m.textContent = p.titulo + ': código salvo (' + z.arquivos.length + ' arquivos, ' + z.ocultos + ' trechos sensíveis ocultados).';
        await carregarProjetos();
      } catch (e) { m.textContent = p.titulo + ': não foi possível salvar. ' + erroAmigavel(e); }
      inp.value = '';
    };
    const ed = el('button', 'btn', 'Editar'); ed.type = 'button';
    ed.onclick = () => { $('#admProj').value = p.slug; modoProjeto(true); $('#admin').scrollIntoView(); };
    acoes.append(bt, inp, ed);
  }
  c.append(el('h3', null, p.titulo), el('p', 'desc', descProj(p)), tags, acoes);
  return c;
}
let COM = new Set();
function renderCartoes() { $('#cartoes').replaceChildren(...PROJ.map(p => cartao(p, COM.has(p.slug)))); }
async function carregarProjetos(selecionar) {
  const com = COM = new Set();
  if (sb) {
    try {
      const a = await sb.from('projetos').select('*').order('ordem');
      const n = (a.data || []).length;
      $('#pInfo').textContent = a.error ? 'Não consegui ler a tabela projetos: ' + erroAmigavel(a.error) + ' Mostrando só os projetos iniciais.'
        : 'No banco há ' + n + ' projeto(s)' + (n ? ': ' + a.data.map(x => x.slug).join(', ') : '. A lista inicial está sendo exibida') + '.';
      if (a.data && a.data.length) { PROJ = a.data; PROJ_NO_BANCO = true; } else if (a.data && PROJ_NO_BANCO) PROJ = [];
      const b = await sb.from('projetos_codigo').select('slug');
      (b.data || []).forEach(x => com.add(x.slug));
    } catch (e) { /* mantém a lista padrão */ }
  }
  renderCartoes();
  const atual = $('#admProj').value;
  const novo = el('option', null, '+ Novo projeto (digite o nome)'); novo.value = '__novo__';
  $('#admProj').replaceChildren(novo, ...PROJ.map(p => { const o = el('option', null, p.titulo); o.value = p.slug; return o; }));
  $('#admProj').value = selecionar || (PROJ.some(p => p.slug === atual) ? atual : '__novo__');
  modoProjeto(!!selecionar || $('#admProj').value !== atual);
}
/* Antes da primeira gravação, copia os 4 projetos iniciais para o banco, para que nenhum suma da lista. */
async function semearPadroes() {
  if (PROJ_NO_BANCO) return;
  const r = await sb.from('projetos').upsert(PADRAO); if (r.error) throw r.error;
  PROJ_NO_BANCO = true;
}

/* ===== cursos e certificações ===== */
let CURSOS = [], cursoEdit = null;
function fimEdicaoCurso() {
  cursoEdit = null; ['#cTitulo', '#cInst', '#cDet', '#cLink', '#cArq'].forEach(s => $(s).value = '');
  $('#cAdd').textContent = 'Adicionar curso'; $('#cCancel').hidden = true;
}
function cardCurso(c) {
  const d = el('div', 'vidro dinamico');
  d.append(el('h3', null, c.titulo), el('p', 'sub', [c.instituicao, c.detalhe].filter(Boolean).join(', ')));
  const u = seguro(c.url);
  if (u) { const a = el('a', null, tr('ver_cert', 'Ver certificado')); a.dataset.i18n = 'ver_cert'; a.dataset.pt = 'Ver certificado'; a.href = u; a.target = '_blank'; a.rel = 'noopener'; d.append(a); }
  return d;
}
async function carregarCursos() {
  if (!sb) return;
  try { const r = await sb.from('cursos').select('*').order('criado_em', { ascending: false }); CURSOS = r.data || []; } catch (e) { CURSOS = []; }
  document.querySelectorAll('#certs .dinamico').forEach(n => n.remove());
  $('#certs').prepend(...CURSOS.map(cardCurso));
  $('#admCursos').replaceChildren(...CURSOS.map(c => {
    const r = el('div', 'item'), b = el('button', 'btn', 'Remover'), ed = el('button', 'btn', 'Editar'), bs = el('div', 'acoes'); b.type = 'button'; ed.type = 'button';
    ed.onclick = () => {
      cursoEdit = c.id; $('#cTitulo').value = c.titulo || ''; $('#cInst').value = c.instituicao || ''; $('#cDet').value = c.detalhe || ''; $('#cLink').value = c.url || ''; $('#cArq').value = '';
      $('#cAdd').textContent = 'Salvar alterações'; $('#cCancel').hidden = false;
      $('#cMsg').textContent = 'Editando: ' + c.titulo + '. Anexe um arquivo só se quiser trocar o certificado.'; $('#cTitulo').scrollIntoView();
    };
    bs.append(ed, b); r.append(el('span', null, c.titulo), bs);
    b.onclick = async () => {
      if (b.dataset.ok !== '1') { b.dataset.ok = '1'; b.textContent = 'Confirmar remoção'; return; }
      const d = await sb.from('cursos').delete().eq('id', c.id).select();
      if (d.error || !d.data || !d.data.length) { $('#cMsg').textContent = 'Não foi possível remover: ' + (d.error ? erroAmigavel(d.error) : 'sem permissão de edição.'); return; }
      carregarCursos();
    };
    return r;
  }));
}

/* ===== área do dono (#admin) ===== */
let sessao = null, zipLido = null, fotoBlob = null;
const LIM_ARQ = 300000, LIM_TOTAL = 4000000, LIM_UPLOAD = 5 * 1024 * 1024;
const EXT_OK = /\.(html?|css|scss|js|mjs|cjs|jsx|ts|tsx|json|md|txt|sql|py|java|php|sh|ya?ml|toml|xml|vue|svelte|c|cpp|h|hpp|cs|go|rs|rb|kt|swift|dart|bat|ps1|ini|cfg|gradle|properties|ipynb|less|sass|mdx|jsonc|graphql|prisma|tf|lua|r|scala|pl|asp|aspx|cshtml|vb)$/i;
const NOME_OK = /^(dockerfile|readme|license|makefile|\.gitignore)$/i;
const DIR_IGN = /(^|\/)(node_modules|\.git|\.vercel|\.next|dist|build|\.venv|venv|__pycache__|\.idea|\.vscode|\.netlify)(\/|$)/i;
const ARQ_IGN = /(^|\/)(\.env(\..*)?|package-lock\.json|yarn\.lock|pnpm-lock\.yaml|vercel\.json|netlify\.toml|firebase\.json|\.firebaserc|procfile|\.ds_store)$/i;

/* junta os arquivos do zip; se houver outro .zip dentro (1 nível), lê o conteúdo dele também */
async function coletar(zip, prefixo, nivel, saida) {
  for (const f of Object.values(zip.files)) {
    if (f.dir) continue;
    const nome = prefixo + f.name.replace(/\\/g, '/');
    if (/(^|\/)__MACOSX\//.test(nome)) continue;
    if (/\.zip$/i.test(nome) && nivel < 1) {
      try { const interno = await JSZip.loadAsync(await f.async('uint8array')); await coletar(interno, nome.replace(/\.zip$/i, '') + '/', nivel + 1, saida); continue; }
      catch (e) { /* não é um zip válido: segue como arquivo comum */ }
    }
    saida.push({ nome, f });
  }
}
function tiposIgnorados(z) {
  return Object.entries(z.tipos).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([e, n]) => e + ' (' + n + ')').join(', ') || 'nenhum';
}
async function lerZip(file) {
  const itens = []; await coletar(await JSZip.loadAsync(file), '', 0, itens);
  itens.sort((a, b) => a.nome.localeCompare(b.nome));
  let raiz = '';   // tira as pastas que envolvem tudo (repo-main/, nome-do-zip/ etc.)
  for (;;) {
    const base = itens.map(i => i.nome.slice(raiz.length)), topo = base.map(n => n.split('/')[0]);
    if (itens.length && base.every(n => n.includes('/')) && topo.every(t => t === topo[0])) raiz += topo[0] + '/'; else break;
  }
  const r = { arquivos: [], ocultos: 0, ignorados: 0, exemplos: [], tipos: {}, truncados: 0, tamanho: 0, cortou: false, total: itens.length };
  for (const { nome, f } of itens) {
    const caminho = nome.slice(raiz.length), arq = caminho.split('/').pop();
    if (DIR_IGN.test(caminho) || ARQ_IGN.test(caminho) || !(EXT_OK.test(arq) || NOME_OK.test(arq))) {
      const ext = ((arq.match(/\.[A-Za-z0-9]+$/) || [arq])[0]).toLowerCase();
      r.ignorados++; r.tipos[ext] = (r.tipos[ext] || 0) + 1; if (r.exemplos.length < 5) r.exemplos.push(caminho); continue;
    }
    let txt = await f.async('string');
    if (txt.length > LIM_ARQ) { txt = txt.slice(0, LIM_ARQ) + '\n\n/* ... arquivo grande: mostrando só o começo ... */'; r.truncados++; }
    const o = ocultar(txt);
    if (r.tamanho + o.texto.length > LIM_TOTAL) { r.cortou = true; break; }
    r.tamanho += o.texto.length; r.ocultos += o.n; r.arquivos.push({ p: caminho, c: o.texto });
  }
  return r;
}
function erroAmigavel(e) {
  const t = (e && e.message) || 'erro desconhecido';
  if (/row-level security|permission denied|not authorized|violates/i.test(t))
    return 'o Supabase bloqueou a gravação. O e-mail logado precisa ser o mesmo da função eh_dono (rode o supabase.sql de novo).';
  if (/bucket not found/i.test(t)) return 'a pasta "portfolio" do Storage não existe. Rode o supabase.sql de novo.';
  if (/relation .* does not exist|schema cache|could not find the table/i.test(t)) return 'falta criar as tabelas. Rode o supabase.sql no SQL Editor.';
  if (/jwt|token|expired/i.test(t)) return 'a sessão expirou. Clique em Sair e entre de novo.';
  return t;
}
async function salvarCodigo(p, z) {
  if (!sb) throw new Error('Supabase não configurado.');
  if (!z.arquivos.length) throw new Error(z.total ? 'Nenhum arquivo de código reconhecido. O zip tinha ' + z.total + ' arquivo(s); tipos ignorados: ' + tiposIgnorados(z) + (z.exemplos.length ? '. Exemplos: ' + z.exemplos.join(', ') : '') + '.' : 'O zip está vazio.');
  await semearPadroes();
  const b = await sb.from('projetos_codigo').upsert({ slug: p.slug, arquivos: z.arquivos, atualizado_em: new Date().toISOString() });
  if (b.error) throw b.error;
  const v = await sb.from('projetos_codigo').select('slug').eq('slug', p.slug);
  if (v.error || !v.data || !v.data.length) throw new Error('o Supabase não confirmou a gravação. Confira a permissão de edição.');
}
async function atualizarLogin() {
  let dono = null;
  if (sb) {
    const { data } = await sb.auth.getSession(); sessao = data.session;
    if (sessao) { const r = await sb.rpc('eh_dono'); dono = r.error ? null : r.data; }
  }
  $('#admStatus').textContent = !sessao ? 'Sessão expirada. Clique em Sair e entre de novo.'
    : 'Conectado como ' + sessao.user.email + '. ' + (dono === true ? 'Permissão de edição: ativa.'
      : dono === false ? 'ATENÇÃO: este e-mail não tem permissão de edição, então nada será salvo. Entre com o e-mail configurado na função eh_dono ou troque o e-mail dentro dela (supabase.sql).'
      : 'Não consegui verificar a permissão. Rode o supabase.sql de novo no Supabase.');
  $('#admFotoSalvar').disabled = !(sessao && fotoBlob);
  $('#admSalvar').disabled = !(sessao && zipLido);
  $('#cAdd').disabled = !sessao;
  $('#pAdd').disabled = !sessao;
}

/* foto */
$('#admFoto').onchange = async e => {
  const f = e.target.files[0]; if (!f) return;
  try {
    fotoBlob = await redimensionar(f);
    mostrarFoto([URL.createObjectURL(fotoBlob)]);
    $('#admFotoMsg').textContent = 'Prévia aplicada no menu lateral. Clique em "Salvar foto" para publicar.';
  } catch (err) { fotoBlob = null; $('#admFotoMsg').textContent = 'Não consegui abrir essa imagem. Tente um JPG ou PNG.'; }
  atualizarLogin();
};
$('#admFotoSalvar').onclick = async () => {
  const m = $('#admFotoMsg'); m.textContent = 'Enviando...';
  const r = await sb.storage.from(BUCKET).upload('foto.jpg', fotoBlob, { upsert: true, contentType: 'image/jpeg', cacheControl: '300' });
  m.textContent = r.error ? 'Não foi possível salvar: ' + erroAmigavel(r.error) : 'Foto publicada. Em até 5 minutos ela aparece para todos os visitantes.';
};

/* cursos */
$('#cCancel').onclick = () => { fimEdicaoCurso(); $('#cMsg').textContent = ''; };
$('#cAdd').onclick = async () => {
  const m = $('#cMsg'), titulo = $('#cTitulo').value.trim();
  if (!titulo) { m.textContent = 'Informe o nome do curso.'; return; }
  const f = $('#cArq').files[0];
  if (f && f.size > LIM_UPLOAD) { m.textContent = 'O arquivo passa de 5 MB. Reduza e tente de novo.'; return; }
  m.textContent = 'Salvando...';
  try {
    let url = $('#cLink').value.trim() || null;
    if (f) {
      const nome = 'certificados/' + Date.now() + '-' + f.name.replace(/[^\w.-]+/g, '_');
      const up = await sb.storage.from(BUCKET).upload(nome, f, { contentType: f.type || undefined }); if (up.error) throw up.error;
      url = urlPublica(nome);
    }
    const linha = { titulo, instituicao: $('#cInst').value.trim() || null, detalhe: $('#cDet').value.trim() || null, url };
    let r;
    if (cursoEdit) {
      r = await sb.from('cursos').update(linha).eq('id', cursoEdit).select();
      if (!r.error && (!r.data || !r.data.length)) throw new Error('sem permissão de edição. Confira o e-mail do ADM.');
    } else r = await sb.from('cursos').insert(linha);
    if (r.error) throw r.error;
    const editou = !!cursoEdit; fimEdicaoCurso();
    m.textContent = editou ? 'Alterações salvas.' : 'Curso adicionado.'; carregarCursos();
  } catch (e) { m.textContent = 'Não foi possível salvar: ' + erroAmigavel(e); }
};

/* projetos: novo projeto, ler zip, salvar código */
const slugDe = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/* cria o projeto com o nome digitado e devolve o identificador; recusa nomes que já existem */
async function criarProjeto() {
  const titulo = $('#pTitulo').value.trim(), slug = slugDe(titulo);
  if (!slug) throw new Error('Informe o nome do projeto.');
  if (PROJ.some(p => p.slug === slug)) throw new Error('Já existe um projeto com esse nome. Escolha-o na lista ou use outro nome.');
  await semearPadroes();
  const linha = {
    slug, titulo, descricao: $('#pDesc').value.trim(), ...($('#pDescEn').value.trim() ? { descricao_en: $('#pDescEn').value.trim() } : {}),
    tecnologias: $('#pTec').value.split(',').map(s => s.trim()).filter(Boolean),
    url_online: $('#pUrl').value.trim() || null, ordem: Math.max(0, ...PROJ.map(p => p.ordem || 0)) + 1
  };
  const r = await sb.from('projetos').upsert(linha); if (r.error) throw r.error;
  PROJ.push(linha);
  ['#pTitulo', '#pDesc', '#pDescEn', '#pTec', '#pUrl'].forEach(s => $(s).value = '');
  return slug;
}
function modoProjeto(preencher) {
  const slug = $('#admProj').value, novo = slug === '__novo__', p = PROJ.find(x => x.slug === slug);
  $('#pAdd').hidden = !novo; $('#pSalvarEd').hidden = novo; $('#pRemover').hidden = novo;
  $('#pRemover').textContent = 'Remover projeto'; delete $('#pRemover').dataset.ok;
  if (!preencher) return;
  $('#pMsg').textContent = '';
  if (novo) ['#pTitulo', '#pDesc', '#pDescEn', '#pTec', '#pUrl'].forEach(s => $(s).value = '');
  else if (p) {
    $('#pTitulo').value = p.titulo || ''; $('#pDesc').value = p.descricao || ''; $('#pDescEn').value = p.descricao_en || '';
    $('#pTec').value = (p.tecnologias || []).join(', '); $('#pUrl').value = p.url_online || '';
  }
}
$('#admProj').onchange = () => modoProjeto(true);
$('#pSalvarEd').onclick = async () => {
  const m = $('#pMsg'), slug = $('#admProj').value, titulo = $('#pTitulo').value.trim(), p = PROJ.find(x => x.slug === slug);
  if (!p) return;
  if (!titulo) { m.textContent = 'Informe o nome do projeto.'; return; }
  m.textContent = 'Salvando...';
  try {
    await semearPadroes();
    const en = $('#pDescEn').value.trim();
    const r = await sb.from('projetos').update({
      titulo, descricao: $('#pDesc').value.trim(), ...((en || p.descricao_en) ? { descricao_en: en || null } : {}),
      tecnologias: $('#pTec').value.split(',').map(s => s.trim()).filter(Boolean), url_online: $('#pUrl').value.trim() || null
    }).eq('slug', slug).select();
    if (r.error) throw r.error;
    if (!r.data || !r.data.length) throw new Error('sem permissão de edição. Confira o e-mail do ADM.');
    await carregarProjetos(slug); $('#pMsg').textContent = 'Alterações salvas.';
  } catch (e) { m.textContent = 'Não foi possível salvar: ' + erroAmigavel(e); }
};
$('#pRemover').onclick = async () => {
  const b = $('#pRemover'), m = $('#pMsg'), slug = $('#admProj').value;
  if (b.dataset.ok !== '1') { b.dataset.ok = '1'; b.textContent = 'Confirmar remoção (apaga também o código)'; return; }
  try {
    await semearPadroes();
    const r = await sb.from('projetos').delete().eq('slug', slug).select();
    if (r.error) throw r.error;
    if (!r.data || !r.data.length) throw new Error('sem permissão de edição. Confira o e-mail do ADM.');
    await carregarProjetos(); $('#pMsg').textContent = 'Projeto removido.';
  } catch (e) { b.textContent = 'Remover projeto'; delete b.dataset.ok; m.textContent = 'Não foi possível remover: ' + erroAmigavel(e); }
};
$('#pAdd').onclick = async () => {
  const m = $('#pMsg'); m.textContent = 'Criando...';
  try { const slug = await criarProjeto(); m.textContent = 'Projeto criado. Ele já aparece em Projetos; anexe o .zip quando quiser.'; await carregarProjetos(slug); }
  catch (e) { m.textContent = 'Não foi possível criar: ' + erroAmigavel(e); }
};
$('#admLer').onclick = async () => {
  const f = $('#admArq').files[0], m = $('#admResumo');
  if (!f) { m.textContent = 'Escolha um arquivo .zip primeiro.'; return; }
  m.textContent = 'Lendo o zip...';
  try {
    zipLido = await lerZip(f);
    if ($('#admProj').value === '__novo__' && !$('#pTitulo').value.trim())
      $('#pTitulo').value = f.name.replace(/\.zip$/i, '').replace(/[-_](main|master)$/i, '').replace(/[-_]+/g, ' ').trim();
    m.textContent = zipLido.arquivos.length + ' arquivos de código lidos (' + Math.round(zipLido.tamanho / 1024) + ' KB)\n' +
      zipLido.ocultos + ' trechos sensíveis ocultados (chaves, URLs do Supabase, hospedagem)\n' +
      zipLido.ignorados + ' arquivos ignorados (.env, node_modules, imagens, configs de hospedagem etc.)' + (zipLido.exemplos.length ? ', por exemplo: ' + zipLido.exemplos.join(', ') : '') + (zipLido.arquivos.length ? '' : '\nNenhum arquivo de código foi reconhecido neste zip. Tipos encontrados: ' + tiposIgnorados(zipLido) + '.') +
      (zipLido.truncados ? '\n' + zipLido.truncados + ' arquivo(s) grande(s) cortado(s) em 300 KB (só o começo aparece).' : '') + (zipLido.cortou ? '\nAviso: o limite de 4 MB foi atingido e os arquivos restantes ficaram de fora.' : '');
    $('#admPrev').disabled = !zipLido.arquivos.length;
  } catch (e) { zipLido = null; m.textContent = 'Não consegui ler esse arquivo. Confirme que é um .zip válido.'; }
  atualizarLogin();
};
$('#admPrev').onclick = () => { if (zipLido) abrirCodigo('Pré-visualização', zipLido.arquivos); };
$('#admSalvar').onclick = async () => {
  const m = $('#admResumo'); if (!zipLido || !sb) return;
  m.textContent = 'Salvando...';
  try {
    if (!zipLido.arquivos.length) throw new Error('Nenhum arquivo de código reconhecido. Tipos encontrados: ' + tiposIgnorados(zipLido) + '.');
    let slug = $('#admProj').value;
    if (slug === '__novo__') slug = await criarProjeto();
    const p = PROJ.find(x => x.slug === slug);
    await salvarCodigo(p, zipLido);
    m.textContent = 'Salvo: ' + zipLido.arquivos.length + ' arquivos em "' + p.titulo + '". Role até a seção Projetos: o botão "Ver código" está no card.';
    await carregarProjetos(slug);
  } catch (e) { m.textContent = 'Não foi possível salvar: ' + erroAmigavel(e); }
};
$('#admArq').onchange = () => $('#admLer').click();

/* ===== registro de visitas ===== */
function aparelho() {
  const u = navigator.userAgent;
  const so = /iPhone|iPad/.test(u) ? 'iOS' : /Android/.test(u) ? 'Android' : /Windows/.test(u) ? 'Windows' : /Mac OS X/.test(u) ? 'macOS' : /Linux/.test(u) ? 'Linux' : 'outro sistema';
  const nav = /Edg\//.test(u) ? 'Edge' : /OPR\//.test(u) ? 'Opera' : /Chrome\//.test(u) ? 'Chrome' : /Firefox\//.test(u) ? 'Firefox' : /Safari\//.test(u) ? 'Safari' : 'outro navegador';
  return nav + ' no ' + so + (/Mobi|Android|iPhone/.test(u) ? ' (celular)' : ' (computador)');
}
async function registrarVisita(nome) {
  if (!sb || sessionStorage.getItem('visita')) return;
  sessionStorage.setItem('visita', '1');
  const p = new URLSearchParams(location.search);
  const origem = (p.get('origem') || p.get('utm_source') || document.referrer || 'direto').slice(0, 300);
  try {
    await sb.from('visitas').insert({ nome: nome || null, aparelho: aparelho(), idioma: (IDIOMA + ' (' + navigator.language + ')').slice(0, 20), tela: screen.width + 'x' + screen.height,
      fuso: Intl.DateTimeFormat().resolvedOptions().timeZone, origem });
  } catch (e) { /* o registro nunca atrapalha a visita */ }
}
async function carregarVisitas() {
  if (!sb) return;
  const r = await sb.from('visitas').select('*').order('criado_em', { ascending: false }).limit(200);
  const tb = $('#visTabela tbody'); tb.replaceChildren();
  if (r.error) { $('#visResumo').textContent = 'Não foi possível carregar as visitas: ' + erroAmigavel(r.error); return; }
  const v = r.data, agora = Date.now(), dia = 86400000, idade = x => agora - new Date(x.criado_em).getTime();
  $('#visResumo').textContent = 'Das ' + v.length + ' visitas mais recentes: ' + v.filter(x => idade(x) < dia).length + ' nas últimas 24 horas, ' +
    v.filter(x => idade(x) < 7 * dia).length + ' nos últimos 7 dias e ' + v.filter(x => x.nome).length + ' com nome informado.';
  v.forEach(x => {
    const tr = document.createElement('tr');
    [new Date(x.criado_em).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }), x.nome || 'Anônimo', x.aparelho, x.fuso, x.origem]
      .forEach(t => tr.append(el('td', null, t || '-')));
    tb.append(tr);
  });
}
$('#visAtualizar').onclick = carregarVisitas;

/* ===== tela de entrada: visitante (sem senha) ou ADM (login Supabase) ===== */
const entrada = $('#entrada');
['.side', 'main'].forEach(s => { $(s).inert = true; });
function liberarPagina(modo) {
  entrada.hidden = true; document.body.classList.remove('travado');
  ['.side', 'main'].forEach(s => { $(s).inert = false; });
  document.body.dataset.modo = modo; sessionStorage.setItem('modo', modo);
  $('#admin').hidden = modo !== 'adm'; $('.admbar').hidden = modo !== 'adm';
  if (modo === 'adm') { atualizarLogin(); carregarVisitas(); carregarProjetos(); }
  scrollTo(0, 0);
}
function mostrarLogin(on) {
  $('#entLogin').hidden = !on; $('#entMenu').hidden = on; $('#entNomeBox').hidden = on;
  if (on) $('#entEmail').focus(); else $('#btnAdm').focus();
}
$('#btnPerfil').onclick = () => { registrarVisita($('#entNome').value.trim()); liberarPagina('visitante'); };
$('#btnAdm').onclick = async () => {
  mostrarLogin(true);
  if (!sb) { $('#entMsg').textContent = 'Supabase ainda não configurado. Preencha o arquivo config.js.'; return; }
  const { data } = await sb.auth.getSession();
  if (data.session) liberarPagina('adm');
};
$('#entVoltar').onclick = () => { $('#entMsg').textContent = ''; mostrarLogin(false); };
$('#entLogin').onsubmit = async e => {
  e.preventDefault();
  const m = $('#entMsg');
  if (!sb) { m.textContent = 'Supabase ainda não configurado. Preencha o arquivo config.js.'; return; }
  m.textContent = 'Entrando...';
  const { error } = await sb.auth.signInWithPassword({ email: $('#entEmail').value.trim(), password: $('#entSenha').value });
  $('#entSenha').value = '';
  if (error) { m.textContent = 'E-mail ou senha incorretos.'; return; }
  m.textContent = ''; liberarPagina('adm');
};
$('#voltarInicio').onclick = e => { e.preventDefault(); sessionStorage.removeItem('modo'); location.reload(); };
$('#btnSair').onclick = async () => { if (sb) await sb.auth.signOut(); sessionStorage.removeItem('modo'); location.reload(); };

/* ao recarregar a página na mesma sessão, não pede a escolha de novo */
(async () => {
  const modo = sessionStorage.getItem('modo');
  if (modo === 'visitante') liberarPagina('visitante');
  else if (modo === 'adm' && sb) { const { data } = await sb.auth.getSession(); if (data.session) liberarPagina('adm'); }
})();

document.addEventListener('idioma', e => { renderCartoes(); desenharTerminal(e.detail.inicial); });
document.querySelectorAll('[data-idioma]').forEach(b => { b.onclick = () => aplicarIdioma(b.dataset.idioma); });
aplicarIdioma(idiomaInicial(), true);

carregarProjetos().then(carregarCursos);