// ==============================================================================
// LÓGICA PRINCIPAL DO SISTEMA: PRÊMIO PNR PADRÃO E BLOCO PADRÃO (Com4ºDN)
// ==============================================================================

const ITENS_ANEXO_AB_PNR = [
    "1. Conservação, manutenção e estética da calçada.",
    "2. Conservação, manutenção e estética dos muros.",
    "3. Conservação, manutenção e estética dos portões.",
    "4. Conservação e manutenção de áreas verdes e jardins.",
    "5. Conservação de instalações elétricas, hidráulicas, sanitárias, calhas pluviais.",
    "6. Conservação e manutenção de fossa, caixa de gordura e sumidouros.",
    "7. Conservação e manutenção das estruturas de alvenaria (fissuras, umidade, argamassa e pintura).",
    "8. Conservação e manutenção dos pisos (cerâmicos e/ou concreto).",
    "9. Conservação e manutenção dos telhados e coberturas (madeira, telhas e forros).",
    "10. Conservação e manutenção das colunas de sustentação do telhado e da casa.",
    "11. Conservação, manutenção e estética das janelas, basculantes e telas contra insetos."
];

const ITENS_ANEXO_AC_BLOCO = [
    "1. Conservação, manutenção e pastilhamento predial da fachada.",
    "2. Conservação, manutenção e estética das varandas.",
    "3. Conservação e manutenção de compartimentos e acessos das áreas comuns.",
    "4. Conservação e manutenção de áreas verdes e jardins.",
    "5. Conservação de instalações elétricas, hidráulicas, sanitárias, pluviais e de incêndio das áreas comuns.",
    "6. Implementação de medidas para promoção da eficiência energética e hídrica do Bloco.",
    "7. Implementação de melhorias para benefício do bem comum dos moradores do Bloco.",
    "8. Conservação e manutenção de bicicletários.",
    "9. Descarte de entulho e outros resíduos nas áreas atinentes ao Bloco.",
    "10. Correta utilização de lixeiras (resíduos comuns, recicláveis e eletrônicos).",
    "11. Conservação e manutenção de estacionamentos."
];

const FUNCOES_COMISSAO = {
    CADASTRAMENTO: [
        'Operador de Cadastramento de Imóveis',
        'Outros'
    ],
    SELECAO_BNVC: [
        'Presidente da Associação dos Permissionários (AP) — Espadarte',
        'Presidente da Associação dos Permissionários (AP) — Albatroz',
        'Presidente da Associação dos Permissionários (AP) — Veleiro/UMI',
        'Prefeito (Vilas Navais)',
        'Encarregado do Patrimônio Imobiliário (Com4ºDN)',
        'Encarregado do Patrimônio Imobiliário (BNVC)',
        'Suboficial-Mor do Com4ºDN',
        'Outros'
    ],
    SELECAO_CIABA: [
        'Presidente da Associação dos Permissionários (AP) — CIABA',
        'Chefe do Departamento de Serviços Gerais (CIABA)',
        'Outros'
    ],
    JULGADORA: [
        'Comandante do 4º Distrito Naval',
        'Chefe do Estado-Maior do Com4ºDN',
        'Subchefe do Estado-Maior do Com4ºDN',
        'Comandante da BNVC',
        'Imediato da BNVC',
        'Comandante do CIABA',
        'Imediato do CIABA',
        'Outros'
    ],
    ADMIN: [
        'Administrador do Sistema',
        'Outros'
    ]
};

let usuarioAtual = null;
let ciclosLista = [];
let cicloAtivo = null;
let participacoesCache = [];
let todosResultadosHistoricos = [];
let perfisLista = [];
let avaliacoesSelecaoCiclo = [];
let avaliacoesJulgadoraCiclo = [];
let minhasAvaliacoesSelecao = {};
let minhasAvaliacoesJulgadora = {};
let fotosPorParticipacao = {};
let participacaoFotosAtualId = null;
let filaFotosCadastro = [];

// Estado do Lightbox (Navegador de Fotos com Setas)
let lightboxFotos = [];
let lightboxIndiceAtual = 0;

// Helper de aviso padrão quando não há ciclo ativo
function htmlAvisoSemCiclo(tituloAba) {
    return `
        <div class="col-span-full bg-amber-50 border border-amber-200 rounded-xl p-6 text-center space-y-2">
            <i class="fa-solid fa-circle-info text-2xl text-amber-600"></i>
            <h3 class="font-bold text-slate-900 text-sm">Nenhum ciclo ativo para exibir ${tituloAba}</h3>
            <p class="text-xs text-slate-600">
                ${usuarioAtual?.perfil === 'admin'
                    ? 'Acesse a aba <strong>Painel Admin</strong> e crie um novo ciclo para iniciar o cadastramento e a votação.'
                    : 'Aguarde a criação de um novo ciclo pelo Administrador do sistema.'}
            </p>
        </div>
    `;
}

// ==============================================================================
// LOGOUT E FORMATAÇÃO DE CAMPOS (NIP E E-MAIL)
// ==============================================================================
async function realizarLogoutSistema() {
    try {
        if (typeof supabaseClient !== 'undefined' && supabaseClient?.auth) {
            await supabaseClient.auth.signOut();
        }
    } catch (err) {
        console.error('Erro ao encerrar sessão:', err);
    } finally {
        localStorage.clear();
        sessionStorage.clear();
        window.location.replace('index.html');
    }
}

function aplicarMascaraNIP(input) {
    let digitos = input.value.replace(/\D/g, '').slice(0, 8);
    if (digitos.length > 6) {
        input.value = `${digitos.slice(0, 2)}.${digitos.slice(2, 6)}.${digitos.slice(6)}`;
    } else if (digitos.length > 2) {
        input.value = `${digitos.slice(0, 2)}.${digitos.slice(2)}`;
    } else {
        input.value = digitos;
    }
}

// ==============================================================================
// HELPERS DE PERMISSÕES E MÚLTIPLAS FUNÇÕES
// ==============================================================================
function normalizarRegistroUnidade(r) {
    const isBloco = r.categoria === 'BLOCO_PADRAO' || /^bloco\b/i.test((r.identificacao || '').trim());
    if (isBloco) {
        return {
            ...r,
            categoria: 'BLOCO_PADRAO',
            vila: 'ALBATROZ',
            grupo_concorrencia: 'ALBATROZ',
            omr: 'BNVC',
            permissionario_posto: null,
            permissionario_nome: null
        };
    }
    return r;
}

function parseFuncoesUsuario(textoFuncao) {
    if (!textoFuncao) return [];
    return textoFuncao
        .split(';')
        .map(f => f.trim())
        .filter(Boolean);
}

function isUsuarioPrefeito(u = usuarioAtual) {
    if (!u) return false;
    return parseFuncoesUsuario(u.funcao_comissao).some(f => /Prefeito/i.test(f));
}

function isUsuarioComandanteOuImediatoOMR(u = usuarioAtual) {
    if (!u) return false;
    return parseFuncoesUsuario(u.funcao_comissao).some(f =>
        /(Comandante da BNVC|Imediato da BNVC|Comandante do CIABA|Imediato do CIABA|Comandante da OMR|Imediato da OMR)/i.test(f)
    );
}

function podeCadastrarImoveis(u = usuarioAtual) {
    if (!u) return false;
    return u.perfil === 'cadastramento' || isUsuarioPrefeito(u);
}

function podeGerarRelatoriosEVerPendencias(u = usuarioAtual) {
    if (!u) return false;
    return u.perfil === 'admin' || isUsuarioPrefeito(u) || isUsuarioComandanteOuImediatoOMR(u);
}

function isMembroVotanteSelecaoObrigatorio(u) {
    if (!u || !u.ativo) return false;
    if (u.perfil !== 'comissao_selecao') return false;
    const funcoes = parseFuncoesUsuario(u.funcao_comissao);
    return funcoes.some(f => f && !/^Outros\b/i.test(f));
}

function isMembroVotanteJulgadoraObrigatorio(u) {
    if (!u || !u.ativo) return false;
    if (u.perfil !== 'comissao_julgadora' && u.perfil !== 'presidente_julgadora') return false;
    const funcoes = parseFuncoesUsuario(u.funcao_comissao);
    return funcoes.some(f => f && !/^Outros\b/i.test(f));
}

function isPerfilJulgadora() {
    return usuarioAtual.perfil === 'comissao_julgadora' || usuarioAtual.perfil === 'presidente_julgadora';
}

document.addEventListener('DOMContentLoaded', async () => {
    usuarioAtual = await AuthService.obterUsuarioLogado(true);
    if (!usuarioAtual) return;

    configurarInterfacePorPerfil();
    configurarAtalhosTecladoLightbox();
    await carregarCiclos();
});

function mostrarToast(msg, tipo = 'sucesso') {
    const toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.className = `fixed bottom-5 right-5 z-50 max-w-sm px-4 py-3 rounded-xl shadow-2xl text-sm font-semibold text-white no-print ${
        tipo === 'erro' ? 'bg-red-600' : 'bg-emerald-600'
    }`;
    toast.classList.remove('hidden');
    setTimeout(() => toast.classList.add('hidden'), 4500);
}

function fecharModal(id) {
    document.getElementById(id).classList.add('hidden');
}

// ==============================================================================
// 1. OTIMIZAÇÃO DE INTERFACE POR PERFIL E FUNÇÃO
// ==============================================================================
function configurarInterfacePorPerfil() {
    document.getElementById('user-nome-guerra').textContent = `${usuarioAtual.posto_graduacao} ${usuarioAtual.nome_guerra}`;
    const labelsPerfil = {
        admin: 'Administrador do Sistema',
        cadastramento: `Cadastramento • OMR ${usuarioAtual.omr}`,
        comissao_selecao: `Comissão de Seleção • OMR ${usuarioAtual.omr}`,
        comissao_julgadora: 'Membro da Comissão Julgadora',
        presidente_julgadora: 'Presidente da Comissão Julgadora'
    };
    const funcaoTexto = usuarioAtual.funcao_comissao ? ` (${usuarioAtual.funcao_comissao})` : '';
    document.getElementById('user-perfil-badge').textContent = (labelsPerfil[usuarioAtual.perfil] || usuarioAtual.perfil) + funcaoTexto;

    atualizarOpcoesFuncaoComissao();

    const p = usuarioAtual.perfil;
    const btnAdmin = document.querySelector('[data-tab="tab-admin"]');
    const btnUsuarios = document.querySelector('[data-tab="tab-usuarios"]');
    const btnSelecao = document.querySelector('[data-tab="tab-selecao"]');
    const btnCadastroImovel = document.querySelector('[data-tab="tab-cadastro-imovel"]');
    const btnJulgadora = document.querySelector('[data-tab="tab-julgadora"]');
    const btnResultados = document.querySelector('[data-tab="tab-resultados"]');
    const btnPendencias = document.querySelector('[data-tab="tab-pendencias"]');
    const btnRelatorios = document.querySelector('[data-tab="tab-relatorios"]');

    if (podeCadastrarImoveis(usuarioAtual)) {
        btnCadastroImovel.classList.remove('hidden');
    }

    if (podeGerarRelatoriosEVerPendencias(usuarioAtual)) {
        btnPendencias.classList.remove('hidden');
        btnRelatorios.classList.remove('hidden');
    }

    if (p === 'admin') {
        btnAdmin.classList.remove('hidden');
        btnUsuarios.classList.remove('hidden');
        btnSelecao.classList.remove('hidden');
        btnJulgadora.classList.remove('hidden');
        btnResultados.classList.remove('hidden');
        ativarAba('tab-admin');
    } else if (p === 'cadastramento') {
        ativarAba('tab-cadastro-imovel');
    } else if (p === 'comissao_selecao') {
        btnSelecao.classList.remove('hidden');
        configurarFiltrosSelecaoPorOMR();
        ativarAba('tab-selecao');
    } else if (p === 'comissao_julgadora' || p === 'presidente_julgadora') {
        btnJulgadora.classList.remove('hidden');
        btnResultados.classList.remove('hidden');
        ativarAba('tab-julgadora');
    }

    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => ativarAba(btn.dataset.tab));
    });
}

function configurarFiltrosSelecaoPorOMR() {
    const badgeOmr = document.getElementById('badge-omr-selecao');
    const selectVila = document.getElementById('filtro-selecao-vila');
    const selectCat = document.getElementById('filtro-selecao-categoria');

    badgeOmr.textContent = `OMR: ${usuarioAtual.omr}`;
    selectVila.innerHTML = '';

    if (usuarioAtual.omr === 'CIABA') {
        selectVila.add(new Option('Vila Naval CIABA', 'CIABA'));
        selectCat.value = 'PNR_PADRAO';
        selectCat.classList.add('hidden');
    } else {
        selectVila.add(new Option('Todas as Vilas (BNVC)', 'TODAS'));
        selectVila.add(new Option('Vila Naval Espadarte', 'ESPADARTE'));
        selectVila.add(new Option('Vila Naval Albatroz', 'ALBATROZ'));
        selectVila.add(new Option('Vila Naval Veleiro', 'VELEIRO'));
        selectVila.add(new Option('Vila Naval UMI', 'UMI'));
    }
}

function ativarAba(tabId) {
    document.querySelectorAll('.tab-content').forEach(sec => sec.classList.add('hidden'));
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('bg-blue-950', 'text-white');
        btn.classList.add('text-blue-100');
    });

    document.getElementById(tabId).classList.remove('hidden');
    const activeBtn = document.querySelector(`[data-tab="${tabId}"]`);
    if (activeBtn) {
        activeBtn.classList.add('bg-blue-950', 'text-white');
        activeBtn.classList.remove('text-blue-100');
    }

    if (tabId === 'tab-usuarios') {
        carregarPerfisSistema();
    } else if (tabId === 'tab-cadastro-imovel') {
        prepararAbaCadastroImovel();
    } else if (tabId === 'tab-selecao') {
        renderizarListaSelecao();
    } else if (tabId === 'tab-julgadora') {
        renderizarListaJulgadora();
    } else if (tabId === 'tab-resultados') {
        renderizarRankings();
    } else if (tabId === 'tab-pendencias') {
        renderizarPainelPendenciasVotacao();
    } else if (tabId === 'tab-relatorios') {
        gerarRelatorioHistorico();
    }
}

// ==============================================================================
// 2. GESTÃO DE CICLOS E CARREGAMENTO DE DADOS
// ==============================================================================
async function carregarCiclos() {
    const { data, error } = await supabaseClient
        .from('ciclos')
        .select('*')
        .order('ano', { ascending: false })
        .order('semestre', { ascending: false });

    if (error) {
        mostrarToast('Erro ao carregar ciclos.', 'erro');
        return;
    }

    ciclosLista = data || [];
    const selectCiclo = document.getElementById('select-ciclo');
    const selectAnterior = document.getElementById('ciclo-anterior');
    const selectRelCiclo = document.getElementById('rel-ciclo');

    selectCiclo.innerHTML = '';
    selectAnterior.innerHTML = '<option value="">Nenhum</option>';
    selectRelCiclo.innerHTML = '<option value="TODOS">Todos os Ciclos Registrados</option>';

    if (ciclosLista.length === 0) {
        cicloAtivo = null;
        participacoesCache = [];
        selectCiclo.innerHTML = '<option value="">Nenhum ciclo criado</option>';
        document.getElementById('header-subtitulo').textContent = 'Nenhum ciclo ativo no momento';
        const badgeFase = document.getElementById('badge-fase-ciclo');
        if (badgeFase) badgeFase.textContent = 'Sem ciclo';

        await carregarPerfisSistema();
        if (usuarioAtual.perfil === 'admin') {
            renderizarDashboardAdmin();
            renderizarPainelAdmin();
        }
        renderizarListaSelecao();
        renderizarListaJulgadora();
        renderizarRankings();
        if (podeGerarRelatoriosEVerPendencias(usuarioAtual)) {
            renderizarPainelPendenciasVotacao();
        }
        return;
    }

    ciclosLista.forEach(c => {
        selectCiclo.add(new Option(c.descricao, c.id));
        selectAnterior.add(new Option(c.descricao, c.id));
        selectRelCiclo.add(new Option(c.descricao, c.id));
    });

    selectCiclo.onchange = () => selecionarCiclo(selectCiclo.value);
    await selecionarCiclo(ciclosLista[0].id);
}

async function selecionarCiclo(cicloId) {
    cicloAtivo = ciclosLista.find(c => c.id === cicloId);
    if (!cicloAtivo) return;

    const nomesFase = {
        CADASTRO_E_SELECAO: 'Fase 1: Seleção (Anexos AB/AC)',
        JULGAMENTO: 'Fase 2: Julgadora (Anexo AD)',
        ENCERRADO: 'Ciclo Encerrado / Homologado'
    };

    document.getElementById('header-subtitulo').textContent = `${cicloAtivo.descricao} • ${nomesFase[cicloAtivo.fase_atual]}`;
    document.getElementById('badge-fase-ciclo').textContent = nomesFase[cicloAtivo.fase_atual];

    prepararAbaCadastroImovel();
    await carregarDadosDoCiclo();
}

async function carregarDadosDoCiclo() {
    await carregarPerfisSistema();

    const { data: allRes } = await supabaseClient
        .from('vw_resultados_consolidados')
        .select('*')
        .order('identificacao', { ascending: true });

    todosResultadosHistoricos = (allRes || []).map(normalizarRegistroUnidade);
    participacoesCache = cicloAtivo ? todosResultadosHistoricos.filter(r => r.ciclo_id === cicloAtivo.id) : [];

    const idsPart = participacoesCache.map(p => p.participacao_id);
    avaliacoesSelecaoCiclo = [];
    avaliacoesJulgadoraCiclo = [];
    fotosPorParticipacao = {};

    if (idsPart.length > 0) {
        const [selRes, julgRes, fotosRes] = await Promise.all([
            supabaseClient.from('avaliacoes_selecao').select('*').in('participacao_id', idsPart),
            supabaseClient.from('avaliacoes_julgadora').select('*').in('participacao_id', idsPart),
            supabaseClient.from('fotos_participacao').select('*').in('participacao_id', idsPart).order('criado_em', { ascending: true })
        ]);

        avaliacoesSelecaoCiclo = selRes.data || [];
        avaliacoesJulgadoraCiclo = julgRes.data || [];

        (fotosRes.data || []).forEach(f => {
            if (!fotosPorParticipacao[f.participacao_id]) fotosPorParticipacao[f.participacao_id] = [];
            fotosPorParticipacao[f.participacao_id].push(f);
        });
    }

    minhasAvaliacoesSelecao = {};
    avaliacoesSelecaoCiclo
        .filter(a => a.avaliador_id === usuarioAtual.id)
        .forEach(a => { minhasAvaliacoesSelecao[a.participacao_id] = a; });

    minhasAvaliacoesJulgadora = {};
    avaliacoesJulgadoraCiclo
        .filter(a => a.julgador_id === usuarioAtual.id)
        .forEach(a => { minhasAvaliacoesJulgadora[a.participacao_id] = a; });

    if (usuarioAtual.perfil === 'admin') {
        renderizarDashboardAdmin();
        renderizarPainelAdmin();
    }

    renderizarListaSelecao();
    renderizarListaUnidadesCadastradasResumo();
    renderizarListaJulgadora();
    renderizarRankings();
    if (podeGerarRelatoriosEVerPendencias(usuarioAtual)) {
        renderizarPainelPendenciasVotacao();
    }
}

// ==============================================================================
// 3. GESTÃO, LISTAGEM, EDIÇÃO E EXCLUSÃO SEGURA DE USUÁRIOS (MÚLTIPLAS FUNÇÕES)
// ==============================================================================
function obterListaFuncoes(papel, omr) {
    if (papel === 'cadastramento') return FUNCOES_COMISSAO.CADASTRAMENTO;
    if (papel === 'comissao_selecao') {
        return omr === 'CIABA' ? FUNCOES_COMISSAO.SELECAO_CIABA : FUNCOES_COMISSAO.SELECAO_BNVC;
    }
    if (papel === 'comissao_julgadora' || papel === 'presidente_julgadora') return FUNCOES_COMISSAO.JULGADORA;
    return FUNCOES_COMISSAO.ADMIN;
}

function renderizarCheckboxesFuncoes(containerId, checkboxName, listaOpcoes, selecionadas = [], onChangeHandler = '') {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = listaOpcoes.map((item, idx) => {
        const isChecked = selecionadas.includes(item);
        const safeId = `${checkboxName}-${idx}`;
        return `
        <label for="${safeId}" class="flex items-start gap-2.5 text-xs text-slate-800 cursor-pointer hover:bg-slate-100 p-1.5 rounded-lg transition">
            <input type="checkbox" id="${safeId}" name="${checkboxName}" value="${item.replace(/"/g, '&quot;')}"
                ${isChecked ? 'checked' : ''}
                ${onChangeHandler ? `onchange="${onChangeHandler}"` : ''}
                class="mt-0.5 w-4 h-4 accent-blue-950 rounded cursor-pointer shrink-0">
            <span class="leading-snug">${item}</span>
        </label>`;
    }).join('');
}

function coletarFuncoesSelecionadas(checkboxName, inputOutrosId) {
    const marcados = Array.from(document.querySelectorAll(`input[name="${checkboxName}"]:checked`))
        .map(el => el.value);

    const resultado = [];
    for (const val of marcados) {
        if (val === 'Outros') {
            const textoOutros = (document.getElementById(inputOutrosId)?.value || '').trim();
            if (textoOutros) resultado.push(`Outros: ${textoOutros}`);
            else resultado.push('Outros');
        } else {
            resultado.push(val);
        }
    }
    return resultado.join('; ');
}

function abrirModalNovoUsuario() {
    const form = document.getElementById('form-criar-usuario-direto');
    if (form) form.reset();
    atualizarOpcoesFuncaoComissao();
    document.getElementById('modal-novo-usuario').classList.remove('hidden');
}

function atualizarOpcoesFuncaoComissao() {
    const papel = document.getElementById('usr-papel')?.value;
    const omrSelect = document.getElementById('usr-omr');
    if (!papel || !omrSelect) return;

    if (papel === 'comissao_julgadora' || papel === 'presidente_julgadora' || papel === 'admin') {
        if (omrSelect.value !== 'COM4DN' && omrSelect.value !== 'BNVC' && omrSelect.value !== 'CIABA') {
            omrSelect.value = 'COM4DN';
        }
    } else if ((papel === 'comissao_selecao' || papel === 'cadastramento') && omrSelect.value === 'COM4DN') {
        omrSelect.value = 'BNVC';
    }

    const listaOpcoes = obterListaFuncoes(papel, omrSelect.value);
    renderizarCheckboxesFuncoes('usr-funcao-container', 'usr-funcao-chk', listaOpcoes, [], 'verificarFuncaoOutros()');
    verificarFuncaoOutros();
}

function verificarFuncaoOutros() {
    const chkOutros = document.querySelector('input[name="usr-funcao-chk"][value="Outros"]');
    const boxOutros = document.getElementById('box-usr-funcao-outros');
    const inpOutros = document.getElementById('usr-funcao-outros');
    if (!boxOutros || !inpOutros) return;

    if (chkOutros && chkOutros.checked) {
        boxOutros.classList.remove('hidden');
        inpOutros.required = true;
    } else {
        boxOutros.classList.add('hidden');
        inpOutros.required = false;
        inpOutros.value = '';
    }
}

document.getElementById('form-criar-usuario-direto').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('btn-criar-usuario');
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Criando conta...';

    try {
        const nip = document.getElementById('usr-nip').value.trim();
        const email = document.getElementById('usr-email').value.trim().toLowerCase();
        const password = document.getElementById('usr-senha').value;
        const posto_graduacao = document.getElementById('usr-posto').value.trim().toUpperCase();
        const nome_guerra = document.getElementById('usr-guerra').value.trim().toUpperCase();
        const nome_completo = document.getElementById('usr-completo').value.trim();
        const perfil = document.getElementById('usr-papel').value;
        const omr = document.getElementById('usr-omr').value;
        const funcao_comissao = coletarFuncoesSelecionadas('usr-funcao-chk', 'usr-funcao-outros');

        if (!funcao_comissao) {
            throw new Error('Selecione pelo menos uma função na comissão.');
        }

        if (!/^\d{2}\.\d{4}\.\d{2}$/.test(nip)) {
            throw new Error('NIP inválido. Use o formato 99.9999.99.');
        }

        const tempClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
            auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
        });

        const { data: signUpData, error: signUpError } = await tempClient.auth.signUp({
            email,
            password,
            options: {
                data: { nip, posto_graduacao, nome_guerra, nome_completo, perfil, omr, funcao_comissao }
            }
        });

        if (signUpError) throw signUpError;

        if (signUpData?.user?.id) {
            await supabaseClient.from('perfis').upsert({
                id: signUpData.user.id,
                nip,
                email,
                posto_graduacao,
                nome_guerra,
                nome_completo,
                perfil,
                omr,
                funcao_comissao,
                ativo: true
            });
        }

        mostrarToast(`Usuário ${posto_graduacao} ${nome_guerra} cadastrado (${funcao_comissao})!`);
        document.getElementById('form-criar-usuario-direto').reset();
        atualizarOpcoesFuncaoComissao();
        fecharModal('modal-novo-usuario');
        await carregarPerfisSistema();
        renderizarDashboardAdmin();
    } catch (err) {
        mostrarToast(err.message || 'Erro ao criar usuário.', 'erro');
    } finally {
        btn.disabled = false;
        btn.innerHTML = '<i class="fa-solid fa-user-plus"></i> Salvar Cadastro';
    }
});

async function carregarPerfisSistema() {
    const { data, error } = await supabaseClient
        .from('perfis')
        .select('*')
        .order('ativo', { ascending: false })
        .order('nome_guerra', { ascending: true });

    if (error) return;

    perfisLista = data || [];
    const badge = document.getElementById('contador-usuarios-badge');
    if (badge) badge.textContent = `${perfisLista.length} usuário(s)`;
    renderizarTabelaUsuarios();
}

function renderizarTabelaUsuarios() {
    const tbody = document.getElementById('tbody-usuarios');
    if (!tbody) return;

    const termo = (document.getElementById('busca-usuarios')?.value || '').toLowerCase();
    const filtroPerfil = document.getElementById('filtro-perfil-usuarios')?.value || 'TODOS';

    const labelsPerfil = {
        admin: 'Administrador',
        cadastramento: 'Cadastramento',
        comissao_selecao: 'Comissão de Seleção',
        comissao_julgadora: 'Comissão Julgadora',
        presidente_julgadora: 'Presidente Julgadora'
    };

    const filtrados = perfisLista.filter(u => {
        if (filtroPerfil !== 'TODOS' && u.perfil !== filtroPerfil) return false;
        if (termo) {
            const texto = `${u.nip} ${u.posto_graduacao} ${u.nome_guerra} ${u.nome_completo} ${u.email} ${u.omr} ${u.funcao_comissao || ''}`.toLowerCase();
            if (!texto.includes(termo)) return false;
        }
        return true;
    });

    if (filtrados.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="p-6 text-center text-slate-500">Nenhum usuário encontrado.</td></tr>';
        return;
    }

    tbody.innerHTML = filtrados.map(u => {
        const nomeExibicaoEscapado = `${u.posto_graduacao || ''} ${u.nome_guerra || ''}`.trim().replace(/'/g, "\\'");
        const ehProprioUsuario = u.id === usuarioAtual.id;
        const funcoesArr = parseFuncoesUsuario(u.funcao_comissao);
        const funcoesHtml = funcoesArr.length > 0
            ? funcoesArr.map(f => `<span class="inline-block bg-slate-100 border border-slate-200 text-slate-800 px-2 py-0.5 rounded text-[11px] mr-1 mb-1">${f}</span>`).join('')
            : '—';

        return `
        <tr class="${!u.ativo ? 'bg-slate-50 opacity-60' : 'hover:bg-slate-50'}">
            <td class="p-3 font-mono text-xs font-bold">${u.nip}</td>
            <td class="p-3 font-bold text-slate-900">${u.posto_graduacao} ${u.nome_guerra}</td>
            <td class="p-3 text-xs text-slate-700">
                ${u.nome_completo}
                <span class="block text-[11px] text-slate-400">${u.email}</span>
            </td>
            <td class="p-3 text-xs">
                <span class="font-semibold text-blue-950">${labelsPerfil[u.perfil] || u.perfil}</span>
                <span class="block text-[11px] text-slate-500">OMR: ${u.omr}</span>
            </td>
            <td class="p-3 text-xs font-medium text-slate-800">${funcoesHtml}</td>
            <td class="p-3 text-center">
                <span class="px-2 py-0.5 rounded-full text-[11px] font-bold ${u.ativo ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}">
                    ${u.ativo ? 'Ativo' : 'Inativo'}
                </span>
            </td>
            <td class="p-3 text-right space-x-1 whitespace-nowrap">
                <button onclick="abrirModalEditarUsuario('${u.id}')" title="Editar dados do usuário"
                    class="px-2.5 py-1 rounded bg-blue-50 hover:bg-blue-100 text-blue-900 text-xs font-semibold border border-blue-200">
                    <i class="fa-solid fa-pen-to-square"></i> Editar
                </button>
                <button onclick="enviarResetSenhaUsuario('${u.nip}')" title="Enviar link de nova senha por e-mail"
                    class="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold">
                    <i class="fa-solid fa-key"></i>
                </button>
                ${!ehProprioUsuario ? `
                    <button onclick="alternarStatusUsuario('${u.id}', ${!u.ativo})"
                        class="px-2.5 py-1 rounded text-xs font-semibold ${u.ativo ? 'bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200' : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'}">
                        ${u.ativo ? 'Desativar' : 'Ativar'}
                    </button>
                    <button onclick="excluirUsuarioAdmin('${u.id}', '${nomeExibicaoEscapado}')" title="Excluir usuário permanentemente"
                        class="px-2.5 py-1 rounded bg-red-50 hover:bg-red-600 text-red-700 hover:text-white border border-red-200 text-xs font-semibold transition">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                ` : `
                    <button disabled title="Você não pode excluir sua própria conta"
                        class="px-2.5 py-1 rounded bg-slate-100 text-slate-400 text-xs cursor-not-allowed">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                `}
            </td>
        </tr>`;
    }).join('');
}

async function excluirUsuarioAdmin(usuarioId, nomeIdentificacao) {
    const confirmou = confirm(
        `ATENÇÃO: Deseja realmente excluir permanentemente o usuário ${nomeIdentificacao}?\n\n` +
        `Esta ação removerá o acesso e desvinculará/limpará dependências automaticamente ` +
        `para não travar o processo de votação ou encerramento do ciclo.`
    );
    if (!confirmou) return;

    try {
        const { error } = await supabaseClient.rpc('admin_excluir_usuario', {
            p_usuario_id: usuarioId
        });

        if (error) throw error;

        mostrarToast(`Usuário ${nomeIdentificacao} excluído com sucesso!`);
        await carregarPerfisSistema();
        if (cicloAtivo) await carregarDadosDoCiclo();
    } catch (err) {
        console.error('Erro ao excluir usuário:', err);
        mostrarToast(err.message || 'Erro ao excluir usuário.', 'erro');
    }
}

function atualizarOpcoesFuncaoEdicao(selecionadasPrevias = []) {
    const papel = document.getElementById('edit-usr-papel').value;
    const omrSelect = document.getElementById('edit-usr-omr');

    if ((papel === 'comissao_selecao' || papel === 'cadastramento') && omrSelect.value === 'COM4DN') {
        omrSelect.value = 'BNVC';
    }

    const listaOpcoes = obterListaFuncoes(papel, omrSelect.value);
    renderizarCheckboxesFuncoes('edit-usr-funcao-container', 'edit-usr-funcao-chk', listaOpcoes, selecionadasPrevias, 'verificarFuncaoOutrosEdicao()');
    verificarFuncaoOutrosEdicao();
}

function verificarFuncaoOutrosEdicao() {
    const chkOutros = document.querySelector('input[name="edit-usr-funcao-chk"][value="Outros"]');
    const boxOutros = document.getElementById('box-edit-usr-funcao-outros');
    const inpOutros = document.getElementById('edit-usr-funcao-outros');
    if (!boxOutros || !inpOutros) return;

    if (chkOutros && chkOutros.checked) {
        boxOutros.classList.remove('hidden');
        inpOutros.required = true;
    } else {
        boxOutros.classList.add('hidden');
        inpOutros.required = false;
    }
}

function abrirModalEditarUsuario(userId) {
    const u = perfisLista.find(item => item.id === userId);
    if (!u) return;

    document.getElementById('edit-usr-id').value = u.id;
    document.getElementById('edit-usr-subtitulo').textContent = `${u.posto_graduacao} ${u.nome_guerra} • NIP ${u.nip}`;
    document.getElementById('edit-usr-nip').value = u.nip;
    document.getElementById('edit-usr-email').value = u.email;
    document.getElementById('edit-usr-posto').value = u.posto_graduacao;
    document.getElementById('edit-usr-guerra').value = u.nome_guerra;
    document.getElementById('edit-usr-completo').value = u.nome_completo;
    document.getElementById('edit-usr-papel').value = u.perfil;
    document.getElementById('edit-usr-omr').value = u.omr;

    const listaOpcoes = obterListaFuncoes(u.perfil, u.omr);
    const funcoesAtuais = parseFuncoesUsuario(u.funcao_comissao);
    const selecionadas = [];
    const textosOutros = [];

    for (const f of funcoesAtuais) {
        if (f.startsWith('Outros:')) {
            selecionadas.push('Outros');
            textosOutros.push(f.replace(/^Outros:\s*/i, ''));
        } else if (listaOpcoes.includes(f)) {
            selecionadas.push(f);
        } else {
            selecionadas.push('Outros');
            textosOutros.push(f);
        }
    }

    atualizarOpcoesFuncaoEdicao(selecionadas);
    document.getElementById('edit-usr-funcao-outros').value = textosOutros.join('; ');
    verificarFuncaoOutrosEdicao();

    document.getElementById('modal-editar-usuario').classList.remove('hidden');
}

document.getElementById('form-editar-usuario').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('btn-salvar-edicao-usuario');
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Salvando...';

    try {
        const id = document.getElementById('edit-usr-id').value;
        const posto_graduacao = document.getElementById('edit-usr-posto').value.trim().toUpperCase();
        const nome_guerra = document.getElementById('edit-usr-guerra').value.trim().toUpperCase();
        const nome_completo = document.getElementById('edit-usr-completo').value.trim();
        const perfil = document.getElementById('edit-usr-papel').value;
        const omr = document.getElementById('edit-usr-omr').value;
        const funcao_comissao = coletarFuncoesSelecionadas('edit-usr-funcao-chk', 'edit-usr-funcao-outros');

        if (!funcao_comissao) {
            throw new Error('Selecione pelo menos uma função na comissão.');
        }

        const { error } = await supabaseClient
            .from('perfis')
            .update({
                posto_graduacao,
                nome_guerra,
                nome_completo,
                perfil,
                omr,
                funcao_comissao
            })
            .eq('id', id);

        if (error) throw error;

        mostrarToast(`Dados de ${posto_graduacao} ${nome_guerra} atualizados!`);
        fecharModal('modal-editar-usuario');
        await carregarPerfisSistema();
        renderizarDashboardAdmin();
    } catch (err) {
        mostrarToast(err.message || 'Erro ao atualizar dados do usuário.', 'erro');
    } finally {
        btn.disabled = false;
        btn.innerHTML = '<i class="fa-solid fa-floppy-disk mr-1"></i> Salvar Alterações';
    }
});

async function alternarStatusUsuario(userId, novoStatus) {
    const { error } = await supabaseClient.from('perfis').update({ ativo: novoStatus }).eq('id', userId);
    if (error) return mostrarToast('Erro ao alterar status do usuário.', 'erro');
    mostrarToast(novoStatus ? 'Acesso ativado.' : 'Acesso desativado.');
    await carregarPerfisSistema();
}

async function enviarResetSenhaUsuario(nip) {
    try {
        const emailMasc = await AuthService.recuperarSenhaPorNIP(nip);
        mostrarToast(`E-mail de redefinição enviado para ${emailMasc}.`);
    } catch (err) {
        mostrarToast(err.message, 'erro');
    }
}

// ==============================================================================
// 4. DASHBOARD EXECUTIVO & QUÓRUM (ADMIN)
// ==============================================================================
function renderizarDashboardAdmin() {
    const kpiContainer = document.getElementById('admin-kpis');
    if (!cicloAtivo) {
        kpiContainer.innerHTML = '';
        return;
    }

    const elegiveis = participacoesCache.filter(p => p.elegivel);
    const totalPNR = elegiveis.filter(p => p.categoria === 'PNR_PADRAO').length;
    const totalBlocos = elegiveis.filter(p => p.categoria === 'BLOCO_PADRAO').length;
    const impedidos = participacoesCache.filter(p => !p.elegivel).length;
    const prazoTexto = cicloAtivo.semestre === 1
        ? 'Notif: 30/JUN • Sel: 05/JUL • Julg: 15/JUL'
        : 'Notif: 30/DEZ • Sel: 05/JAN • Julg: 15/JAN';

    kpiContainer.innerHTML = `
        <div class="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <p class="text-xs font-bold uppercase text-slate-400">PNR Elegíveis no Ciclo</p>
            <p class="text-2xl font-extrabold text-blue-950 mt-1">${totalPNR}</p>
            <p class="text-[11px] text-slate-500 mt-1">Impedidos/Notificados: ${impedidos}</p>
        </div>
        <div class="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <p class="text-xs font-bold uppercase text-slate-400">Blocos Albatroz Elegíveis</p>
            <p class="text-2xl font-extrabold text-blue-950 mt-1">${totalBlocos}</p>
            <p class="text-[11px] text-slate-500 mt-1">Exclusivo Vila Naval Albatroz</p>
        </div>
        <div onclick="ativarAba('tab-usuarios')" class="bg-white p-4 rounded-xl border border-slate-200 shadow-sm cursor-pointer hover:border-blue-900 transition">
            <p class="text-xs font-bold uppercase text-slate-400">Usuários Cadastrados</p>
            <p class="text-2xl font-extrabold text-emerald-700 mt-1">${perfisLista.length}</p>
            <p class="text-[11px] text-blue-800 font-semibold mt-1">Clique para listar todos &rarr;</p>
        </div>
        <div class="bg-amber-50 p-4 rounded-xl border border-amber-200 shadow-sm">
            <p class="text-xs font-bold uppercase text-amber-800"><i class="fa-regular fa-clock mr-1"></i>Prazos da Norma</p>
            <p class="text-xs font-bold text-blue-950 mt-2">${prazoTexto}</p>
            <p class="text-[11px] text-amber-800 mt-1">NORDINAVNORTE 02.4-01D</p>
        </div>
    `;

    const btnImportar = document.getElementById('btn-importar-base');
    if (cicloAtivo.ciclo_anterior_id && cicloAtivo.fase_atual === 'CADASTRO_E_SELECAO') {
        btnImportar.classList.remove('hidden');
    } else {
        btnImportar.classList.add('hidden');
    }

    const painelQuorum = document.getElementById('painel-quorum-comissoes');
    const membrosSelecao = perfisLista.filter(isMembroVotanteSelecaoObrigatorio);
    const membrosJulgadora = perfisLista.filter(isMembroVotanteJulgadoraObrigatorio);

    const linhasSel = membrosSelecao.map(m => {
        const alvo = elegiveis.filter(p => p.omr === m.omr).length;
        const feitos = avaliacoesSelecaoCiclo.filter(a => a.avaliador_id === m.id).length;
        return `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs border ${feitos >= alvo && alvo > 0 ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-white border-slate-200 text-slate-700'}">
            <strong>${m.posto_graduacao} ${m.nome_guerra}</strong> (OMR ${m.omr}): ${feitos}/${alvo}
        </span>`;
    }).join(' ');

    const finalistas = obterFinalistasFase2().length;
    const linhasJulg = membrosJulgadora.map(m => {
        const feitos = avaliacoesJulgadoraCiclo.filter(a => a.julgador_id === m.id).length;
        return `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs border ${feitos >= finalistas && finalistas > 0 ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-white border-slate-200 text-slate-700'}">
            <strong>${m.posto_graduacao} ${m.nome_guerra}</strong>: ${feitos}/${finalistas}
        </span>`;
    }).join(' ');

    painelQuorum.innerHTML = `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div class="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                <p class="font-bold text-slate-700 uppercase">Progresso Comissão de Seleção (Obrigatórios):</p>
                <div class="flex flex-wrap gap-1.5">${linhasSel || '<span class="text-slate-400">Nenhum membro obrigatório cadastrado.</span>'}</div>
            </div>
            <div class="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                <p class="font-bold text-slate-700 uppercase">Progresso Comissão Julgadora (Obrigatórios):</p>
                <div class="flex flex-wrap gap-1.5">${linhasJulg || '<span class="text-slate-400">Nenhum julgador obrigatório cadastrado.</span>'}</div>
            </div>
        </div>
    `;
}

async function importarImoveisCicloAnterior() {
    if (!cicloAtivo?.ciclo_anterior_id) return;
    if (!confirm('Deseja importar todos os imóveis e blocos do ciclo anterior para este ciclo?')) return;

    try {
        const { data: anteriores } = await supabaseClient
            .from('participacoes')
            .select('imovel_id, imoveis(vila)')
            .eq('ciclo_id', cicloAtivo.ciclo_anterior_id);

        if (!anteriores || anteriores.length === 0) {
            mostrarToast('Nenhum imóvel encontrado no ciclo anterior.', 'erro');
            return;
        }

        let importados = 0;
        for (const item of anteriores) {
            if (item.imoveis?.vila === 'CIABA' && cicloAtivo.semestre === 2) continue;
            const { error } = await supabaseClient.from('participacoes').insert({
                ciclo_id: cicloAtivo.id,
                imovel_id: item.imovel_id,
                cadastrado_por: usuarioAtual.id
            });
            if (!error) importados++;
        }

        mostrarToast(`${importados} imóveis/blocos importados com sucesso!`);
        await carregarDadosDoCiclo();
    } catch (err) {
        mostrarToast('Erro ao importar imóveis.', 'erro');
    }
}

// ==============================================================================
// 5. ABA DE CADASTRO DE IMÓVEL / BLOCO (PREFEITO E CADASTRAMENTO)
// ==============================================================================
function prepararAbaCadastroImovel() {
    const form = document.getElementById('form-cadastro-imovel');
    const aviso = document.getElementById('aviso-fase-cadastro');
    if (!form || !cicloAtivo) return;

    const permitido = cicloAtivo.fase_atual === 'CADASTRO_E_SELECAO' && podeCadastrarImoveis(usuarioAtual);
    if (permitido) {
        form.classList.remove('hidden');
        aviso.classList.add('hidden');
        ajustarFormularioCategoria();
    } else {
        form.classList.add('hidden');
        aviso.classList.remove('hidden');
    }
    renderizarListaUnidadesCadastradasResumo();
}

function renderizarListaUnidadesCadastradasResumo() {
    const box = document.getElementById('lista-unidades-cadastradas-resumo');
    if (!box) return;

    const lista = participacoesCache.filter(p => usuarioAtual.perfil === 'admin' || p.omr === usuarioAtual.omr);
    if (lista.length === 0) {
        box.innerHTML = '<p class="col-span-full text-xs text-slate-500">Nenhuma unidade cadastrada neste ciclo ainda.</p>';
        return;
    }

    box.innerHTML = lista.map(p => {
        const fotos = fotosPorParticipacao[p.participacao_id] || [];
        const isBloco = p.categoria === 'BLOCO_PADRAO';
        return `
        <div class="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-2">
            <div>
                <span class="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-blue-950 text-white">
                    ${isBloco ? 'BLOCO • ALBATROZ' : `PNR • ${p.vila}`}
                </span>
                <p class="font-bold text-sm text-slate-900 mt-1">${p.identificacao}</p>
                ${!isBloco && p.permissionario_nome ? `<p class="text-[11px] text-slate-600">${p.permissionario_posto || ''} ${p.permissionario_nome}</p>` : ''}
            </div>
            <button onclick="abrirGaleriaFotos('${p.participacao_id}', true)" class="px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                <i class="fa-solid fa-camera mr-1"></i> ${fotos.length}
            </button>
        </div>`;
    }).join('');
}

function adicionarArquivosFilaCadastro(fileList) {
    if (!fileList || fileList.length === 0) return;
    for (const f of fileList) {
        filaFotosCadastro.push(f);
    }
    document.getElementById('resumo-fotos-cadastro').textContent = `${filaFotosCadastro.length} foto(s) pronta(s) para envio.`;
}

function ajustarFormularioCategoria() {
    const cat = document.getElementById('cad-categoria').value;
    const selectVila = document.getElementById('cad-vila');
    const grupoPerm = document.getElementById('grupo-permissionario');
    const lblId = document.getElementById('lbl-identificacao');

    selectVila.innerHTML = '';

    if (cat === 'BLOCO_PADRAO') {
        if (usuarioAtual.omr !== 'BNVC') {
            mostrarToast('Apenas a OMR BNVC cadastra Blocos na Vila Albatroz.', 'erro');
            document.getElementById('cad-categoria').value = 'PNR_PADRAO';
            return ajustarFormularioCategoria();
        }
        selectVila.add(new Option('Vila Naval Albatroz', 'ALBATROZ'));
        selectVila.value = 'ALBATROZ';
        grupoPerm.classList.add('hidden');
        lblId.textContent = 'Identificação do Bloco (Ex: Bloco Alfa, Bloco Bravo...)';
    } else {
        grupoPerm.classList.remove('hidden');
        lblId.textContent = 'Identificação do PNR (Ex: Casa 14 - Rua B)';

        const vilasBNVC = [
            ['ESPADARTE', 'Vila Naval Espadarte'],
            ['ALBATROZ', 'Vila Naval Albatroz'],
            ['VELEIRO', 'Vila Naval Veleiro'],
            ['UMI', 'Vila Naval UMI']
        ];

        if (usuarioAtual.omr === 'BNVC') {
            vilasBNVC.forEach(([val, txt]) => selectVila.add(new Option(txt, val)));
        }
        if (usuarioAtual.omr === 'CIABA' && cicloAtivo?.semestre === 1) {
            selectVila.add(new Option('Vila Naval CIABA (Anual)', 'CIABA'));
        }
    }
}

function comprimirImagemClientSide(file, maxLargura = 1280, qualidade = 0.8) {
    return new Promise((resolve) => {
        if (!file.type.startsWith('image/')) return resolve(file);
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                let { width, height } = img;
                if (width > maxLargura) {
                    height = Math.round((height * maxLargura) / width);
                    width = maxLargura;
                }
                const canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);
                canvas.toBlob((blob) => resolve(blob || file), 'image/jpeg', qualidade);
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    });
}

async function uploadArquivosStorage(participacaoId, fileList) {
    for (const file of fileList) {
        const blobOtimizado = await comprimirImagemClientSide(file);
        const fileName = `${cicloAtivo.id}/${participacaoId}/${Date.now()}_${Math.random().toString(36).slice(2, 7)}.jpg`;

        const { error: upErr } = await supabaseClient.storage
            .from('imoveis-fotos')
            .upload(fileName, blobOtimizado, { contentType: 'image/jpeg' });

        if (upErr) {
            console.error('Erro upload:', upErr);
            continue;
        }

        const { data: urlData } = supabaseClient.storage
            .from('imoveis-fotos')
            .getPublicUrl(fileName);

        await supabaseClient.from('fotos_participacao').insert({
            participacao_id: participacaoId,
            storage_path: fileName,
            public_url: urlData.publicUrl,
            enviado_por: usuarioAtual.id
        });
    }
}

document.getElementById('form-cadastro-imovel').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!podeCadastrarImoveis(usuarioAtual)) {
        mostrarToast('Apenas o Prefeito ou o perfil Cadastramento podem cadastrar imóveis.', 'erro');
        return;
    }

    const btn = document.getElementById('btn-salvar-imovel');
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Salvando...';

    try {
        let categoria = document.getElementById('cad-categoria').value;
        let identificacao = document.getElementById('cad-identificacao').value.trim();

        if (/^bloco\b/i.test(identificacao)) {
            categoria = 'BLOCO_PADRAO';
        }

        const vila = categoria === 'BLOCO_PADRAO' ? 'ALBATROZ' : document.getElementById('cad-vila').value;
        const omr = vila === 'CIABA' ? 'CIABA' : 'BNVC';
        const permPosto = categoria === 'PNR_PADRAO' ? document.getElementById('cad-perm-posto').value.trim().toUpperCase() : null;
        const permNome = categoria === 'PNR_PADRAO' ? document.getElementById('cad-perm-nome').value.trim() : null;

        const { data: imovelData, error: imovelErr } = await supabaseClient
            .from('imoveis')
            .upsert({
                categoria,
                vila,
                omr,
                identificacao,
                permissionario_posto: permPosto,
                permissionario_nome: permNome
            }, { onConflict: 'vila,identificacao' })
            .select()
            .single();

        if (imovelErr) throw imovelErr;

        const { data: partData, error: partErr } = await supabaseClient
            .from('participacoes')
            .insert({
                ciclo_id: cicloAtivo.id,
                imovel_id: imovelData.id,
                cadastrado_por: usuarioAtual.id
            })
            .select()
            .single();

        if (partErr) throw partErr;

        if (filaFotosCadastro.length > 0) {
            await uploadArquivosStorage(partData.id, filaFotosCadastro);
        }

        document.getElementById('form-cadastro-imovel').reset();
        filaFotosCadastro = [];
        document.getElementById('resumo-fotos-cadastro').textContent = 'Nenhuma foto selecionada.';
        ajustarFormularioCategoria();

        mostrarToast('Imóvel/Bloco cadastrado com sucesso!');
        await carregarDadosDoCiclo();
    } catch (err) {
        mostrarToast(err.message || 'Erro ao cadastrar imóvel.', 'erro');
    } finally {
        btn.disabled = false;
        btn.innerHTML = '<i class="fa-solid fa-check mr-1"></i> Salvar Cadastro';
    }
});

// ==============================================================================
// 6. AVALIAÇÃO FASE 1 (COMISSÃO DE SELEÇÃO) E LIBERAÇÃO AUTOMÁTICA PARA JULGADORA
// ==============================================================================
function renderizarListaSelecao() {
    const grid = document.getElementById('grid-selecao');
    if (!grid) return;

    if (!cicloAtivo) {
        const txtProg = document.getElementById('texto-progresso-selecao');
        const barraProg = document.getElementById('barra-progresso-selecao');
        if (txtProg) txtProg.textContent = '0 / 0 avaliados (0%)';
        if (barraProg) barraProg.style.width = '0%';
        grid.innerHTML = htmlAvisoSemCiclo('a Comissão de Seleção');
        return;
    }

    const catFiltro = document.getElementById('filtro-selecao-categoria').value;
    const vilaFiltro = document.getElementById('filtro-selecao-vila').value || 'TODAS';
    const statusFiltro = document.getElementById('filtro-selecao-status').value;

    const elegiveisMinhaOMR = participacoesCache.filter(p => p.elegivel && (usuarioAtual.perfil === 'admin' || p.omr === usuarioAtual.omr));
    const avaliadosPorMim = elegiveisMinhaOMR.filter(p => minhasAvaliacoesSelecao[p.participacao_id]).length;
    const pct = elegiveisMinhaOMR.length > 0 ? Math.round((avaliadosPorMim / elegiveisMinhaOMR.length) * 100) : 0;
    document.getElementById('texto-progresso-selecao').textContent = `${avaliadosPorMim} / ${elegiveisMinhaOMR.length} avaliados (${pct}%)`;
    document.getElementById('barra-progresso-selecao').style.width = `${pct}%`;

    let lista = participacoesCache.filter(p => {
        if (usuarioAtual.perfil === 'comissao_selecao' && p.omr !== usuarioAtual.omr) return false;
        if (catFiltro !== 'TODOS' && p.categoria !== catFiltro) return false;
        if (vilaFiltro !== 'TODAS' && p.vila !== vilaFiltro) return false;
        if (statusFiltro === 'PENDENTES' && (minhasAvaliacoesSelecao[p.participacao_id] || !p.elegivel)) return false;
        if (statusFiltro === 'AVALIADOS' && !minhasAvaliacoesSelecao[p.participacao_id]) return false;
        return true;
    });

    if (lista.length === 0) {
        grid.innerHTML = `<div class="col-span-full bg-white p-8 rounded-xl text-center text-slate-500 text-sm border">
            Nenhum imóvel/bloco cadastrado para avaliação neste filtro.
        </div>`;
        return;
    }

    grid.innerHTML = lista.map(p => {
        const fotos = fotosPorParticipacao[p.participacao_id] || [];
        const capa = fotos.length > 0 ? fotos[0].public_url : null;
        const minhaAval = minhasAvaliacoesSelecao[p.participacao_id];
        const podeAvaliar = (cicloAtivo.fase_atual === 'CADASTRO_E_SELECAO' || usuarioAtual.perfil === 'admin') && p.elegivel;
        const isBloco = p.categoria === 'BLOCO_PADRAO';
        const etiquetaBadge = isBloco ? 'BLOCO • ALBATROZ' : `PNR • ${p.vila}`;

        let statusHtml = '';
        if (!p.elegivel) {
            statusHtml = `<span class="px-2 py-0.5 rounded text-[11px] font-bold bg-red-100 text-red-800"><i class="fa-solid fa-ban mr-1"></i>Impedido</span>`;
        } else if (minhaAval) {
            statusHtml = `<span class="px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-100 text-emerald-800"><i class="fa-solid fa-check mr-1"></i>Sua Nota: ${Math.round(Number(minhaAval.media_ficha))}</span>`;
        } else {
            statusHtml = `<span class="px-2 py-0.5 rounded text-[11px] font-bold bg-amber-100 text-amber-800">Pendente</span>`;
        }

        return `
        <div class="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
            <div class="h-44 bg-slate-200 relative cursor-pointer group"
                 onclick="${fotos.length > 0 ? `abrirLightbox('${p.participacao_id}', 0)` : `abrirGaleriaFotos('${p.participacao_id}', false)`}">
                ${capa
                    ? `<img src="${capa}" class="w-full h-full object-cover group-hover:scale-105 transition duration-300">`
                    : `<div class="w-full h-full flex flex-col items-center justify-center text-slate-400"><i class="fa-solid fa-image text-3xl mb-1"></i><span class="text-xs">Sem fotos anexadas</span></div>`
                }
                <span class="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-md text-[11px] font-bold bg-blue-950/90 text-white">
                    ${etiquetaBadge}
                </span>
                <span class="absolute bottom-2.5 right-2.5 px-2 py-1 rounded bg-black/70 text-white text-xs">
                    <i class="fa-solid fa-images mr-1"></i> ${fotos.length}
                </span>
            </div>

            <div class="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                    <div class="flex items-center justify-between gap-2 mb-1">
                        <h3 class="font-bold text-base text-slate-900">${p.identificacao}</h3>
                        ${statusHtml}
                    </div>
                    ${!isBloco && p.permissionario_nome ? `<p class="text-xs text-slate-600"><i class="fa-solid fa-user mr-1 text-slate-400"></i> ${p.permissionario_posto || ''} ${p.permissionario_nome}</p>` : ''}
                    <p class="text-xs text-slate-500 mt-1">Média Final Comissão (${p.qtd_avaliadores_selecao} aval.): <strong>${Number(p.media_selecao).toFixed(2)}</strong></p>
                </div>

                <div class="pt-2 border-t flex gap-2">
                    <button onclick="${fotos.length > 0 ? `abrirLightbox('${p.participacao_id}', 0)` : `abrirGaleriaFotos('${p.participacao_id}', false)`}"
                        class="px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                        <i class="fa-solid fa-images"></i> Fotos
                    </button>
                    ${podeAvaliar ? `
                        <button onclick="abrirFichaSelecao('${p.participacao_id}')"
                            class="flex-1 bg-blue-950 hover:bg-blue-900 text-white py-2 px-3 rounded-lg text-xs font-semibold">
                            <i class="fa-solid fa-clipboard-list mr-1"></i> ${minhaAval ? 'Editar Ficha' : 'Avaliar Imóvel'}
                        </button>
                    ` : ''}
                </div>
            </div>
        </div>`;
    }).join('');
}

function abrirFichaSelecao(participacaoId) {
    const p = participacoesCache.find(item => item.participacao_id === participacaoId);
    if (!p) return;

    document.getElementById('ficha-sel-participacao-id').value = participacaoId;
    const isBloco = p.categoria === 'BLOCO_PADRAO';
    document.getElementById('ficha-sel-badge').textContent = isBloco ? 'Anexo AC • Bloco Padrão' : 'Anexo AB • PNR Padrão';
    document.getElementById('ficha-sel-titulo').textContent = isBloco ? `${p.identificacao} (ALBATROZ)` : `${p.identificacao} (${p.vila})`;

    const itens = isBloco ? ITENS_ANEXO_AC_BLOCO : ITENS_ANEXO_AB_PNR;
    const avalAnterior = minhasAvaliacoesSelecao[participacaoId] || {};
    document.getElementById('ficha-sel-obs').value = avalAnterior.observacoes || '';

    const container = document.getElementById('lista-itens-selecao');
    container.innerHTML = itens.map((texto, idx) => {
        const num = String(idx + 1).padStart(2, '0');
        const campo = `item_${num}`;
        const valorSalvo = avalAnterior[campo];
        const isNA = avalAnterior.id && (valorSalvo === null || valorSalvo === undefined);
        const notaInteira = (!isNA && valorSalvo !== undefined && valorSalvo !== null) ? Math.round(Number(valorSalvo)) : 8;

        return `
        <div class="p-3.5 bg-white flex flex-col md:flex-row md:items-center justify-between gap-3">
            <label class="text-xs sm:text-sm text-slate-700 flex-1">${texto}</label>
            <div class="flex items-center gap-2.5 shrink-0">
                <input type="range" id="slider-${campo}" min="0" max="10" step="1"
                    value="${notaInteira}"
                    ${isNA ? 'disabled' : ''}
                    oninput="sincronizarSliderCaixa('${campo}', this.value)"
                    class="w-28 sm:w-36 h-2 bg-slate-300 rounded-lg appearance-none cursor-pointer accent-blue-950 disabled:opacity-40">

                <input type="number" id="input-${campo}" step="1" min="0" max="10"
                    value="${isNA ? '' : notaInteira}"
                    ${isNA ? 'disabled' : 'required'}
                    oninput="sincronizarSliderCaixa('${campo}', this.value)"
                    class="w-14 border border-slate-300 rounded-lg px-2 py-1 text-sm font-bold text-center text-blue-950 disabled:bg-slate-100 disabled:text-slate-400">

                <label class="flex items-center gap-1 text-xs font-semibold text-slate-600 cursor-pointer select-none bg-slate-100 px-2.5 py-1.5 rounded-lg">
                    <input type="checkbox" id="na-${campo}" ${isNA ? 'checked' : ''} onchange="alternarNA('${campo}')"> N/A
                </label>
            </div>
        </div>`;
    }).join('');

    recalcularPreviewSelecao();
    document.getElementById('modal-ficha-selecao').classList.remove('hidden');
}

function sincronizarSliderCaixa(campo, valorBruto) {
    const slider = document.getElementById(`slider-${campo}`);
    const input = document.getElementById(`input-${campo}`);

    if (valorBruto === '') {
        recalcularPreviewSelecao();
        return;
    }

    let val = parseInt(valorBruto, 10);
    if (isNaN(val)) val = 0;
    if (val < 0) val = 0;
    if (val > 10) val = 10;

    slider.value = val;
    input.value = val;
    recalcularPreviewSelecao();
}

function alternarNA(campo) {
    const chk = document.getElementById(`na-${campo}`);
    const inp = document.getElementById(`input-${campo}`);
    const slider = document.getElementById(`slider-${campo}`);

    if (chk.checked) {
        inp.value = '';
        inp.disabled = true;
        inp.required = false;
        slider.disabled = true;
    } else {
        inp.disabled = false;
        inp.required = true;
        slider.disabled = false;
        inp.value = slider.value || 8;
    }
    recalcularPreviewSelecao();
}

function recalcularPreviewSelecao() {
    let soma = 0;
    let qtd = 0;
    for (let i = 1; i <= 11; i++) {
        const campo = `item_${String(i).padStart(2, '0')}`;
        const chk = document.getElementById(`na-${campo}`);
        const inp = document.getElementById(`input-${campo}`);
        if (chk && !chk.checked && inp.value !== '') {
            const val = parseInt(inp.value, 10);
            if (!isNaN(val)) {
                soma += val;
                qtd++;
            }
        }
    }
    document.getElementById('ficha-sel-media-preview').textContent = qtd > 0 ? (soma / qtd).toFixed(2) : '0.00';
}

document.getElementById('form-ficha-selecao').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('btn-salvar-ficha-sel');
    btn.disabled = true;
    btn.textContent = 'Salvando...';

    try {
        const participacaoId = document.getElementById('ficha-sel-participacao-id').value;
        const payload = {
            participacao_id: participacaoId,
            avaliador_id: usuarioAtual.id,
            observacoes: document.getElementById('ficha-sel-obs').value.trim()
        };

        for (let i = 1; i <= 11; i++) {
            const campo = `item_${String(i).padStart(2, '0')}`;
            const isNA = document.getElementById(`na-${campo}`).checked;
            const val = document.getElementById(`input-${campo}`).value;
            payload[campo] = isNA ? null : parseInt(val, 10);
        }

        const { error } = await supabaseClient
            .from('avaliacoes_selecao')
            .upsert(payload, { onConflict: 'participacao_id,avaliador_id' });

        if (error) throw error;

        mostrarToast('Ficha de avaliação registrada!');
        fecharModal('modal-ficha-selecao');
        await carregarDadosDoCiclo();

        await verificarConclusaoAutomaticaSelecao();
    } catch (err) {
        mostrarToast(err.message || 'Erro ao salvar avaliação.', 'erro');
    } finally {
        btn.disabled = false;
        btn.textContent = 'Registrar Avaliação';
    }
});

// ==============================================================================
// VERIFICAÇÃO AUTOMÁTICA: LIBERA PARA COMISSÃO JULGADORA QUANDO TODOS VOTAREM
// ==============================================================================
async function verificarConclusaoAutomaticaSelecao() {
    if (!cicloAtivo || cicloAtivo.fase_atual !== 'CADASTRO_E_SELECAO') return;

    const elegiveis = participacoesCache.filter(p => p.elegivel);
    if (elegiveis.length === 0) return;

    const membrosObrigatorios = perfisLista.filter(isMembroVotanteSelecaoObrigatorio);
    if (membrosObrigatorios.length === 0) return;

    let algumVotoPendente = false;
    let totalAvaliacoesEsperadas = 0;

    for (const membro of membrosObrigatorios) {
        const unidadesDaOMR = elegiveis.filter(p => p.omr === membro.omr);
        if (unidadesDaOMR.length === 0) continue;

        totalAvaliacoesEsperadas += unidadesDaOMR.length;
        for (const unidade of unidadesDaOMR) {
            const jaVotou = avaliacoesSelecaoCiclo.some(
                a => a.avaliador_id === membro.id && a.participacao_id === unidade.participacao_id
            );
            if (!jaVotou) {
                algumVotoPendente = true;
                break;
            }
        }
        if (algumVotoPendente) break;
    }

    if (!algumVotoPendente && totalAvaliacoesEsperadas > 0) {
        await executarClassificacaoTop5ELiberarJulgadora(true);
    }
}

async function executarClassificacaoTop5ELiberarJulgadora(automatico = false) {
    try {
        await supabaseClient.from('participacoes').update({ classificado_fase_2: false }).eq('ciclo_id', cicloAtivo.id);

        const gruposPNR = ['ESPADARTE', 'ALBATROZ', 'VELEIRO / UMI', 'CIABA'];
        let idsClassificados = [];

        for (const g of gruposPNR) {
            const top5 = participacoesCache
                .filter(p => p.categoria === 'PNR_PADRAO' && p.grupo_concorrencia === g && p.elegivel)
                .sort((a, b) => Number(b.media_selecao) - Number(a.media_selecao))
                .slice(0, 5);
            idsClassificados.push(...top5.map(i => i.participacao_id));
        }

        const blocosElegiveis = participacoesCache.filter(p => p.categoria === 'BLOCO_PADRAO' && p.elegivel);
        idsClassificados.push(...blocosElegiveis.map(i => i.participacao_id));

        if (idsClassificados.length > 0) {
            await supabaseClient.from('participacoes').update({ classificado_fase_2: true }).in('id', idsClassificados);
        }

        await supabaseClient.from('ciclos').update({ fase_atual: 'JULGAMENTO' }).eq('id', cicloAtivo.id);

        if (automatico) {
            mostrarToast(`Todos os membros da Seleção votaram! ${idsClassificados.length} imóveis/blocos foram liberados automaticamente para a Comissão Julgadora.`);
        } else {
            mostrarToast(`Fase 2 iniciada com ${idsClassificados.length} finalistas classificados!`);
        }

        await carregarCiclos();
    } catch (err) {
        mostrarToast('Erro ao classificar candidatos para a Comissão Julgadora.', 'erro');
    }
}

// ==============================================================================
// 7. FASE 2: COMISSÃO JULGADORA (SLIDER 0 A 10 + TOP 5 + ANONIMATO)
// ==============================================================================
function obterFinalistasFase2() {
    const elegiveis = participacoesCache.filter(p => p.classificado_fase_2 && p.elegivel);
    const gruposPNR = ['ESPADARTE', 'ALBATROZ', 'VELEIRO / UMI', 'CIABA'];
    let resultado = [];

    gruposPNR.forEach(g => {
        const top5 = elegiveis
            .filter(p => p.categoria === 'PNR_PADRAO' && p.grupo_concorrencia === g)
            .sort((a, b) => Number(b.media_selecao) - Number(a.media_selecao))
            .slice(0, 5);
        resultado.push(...top5);
    });

    const blocos = elegiveis
        .filter(p => p.categoria === 'BLOCO_PADRAO')
        .sort((a, b) => Number(b.media_selecao) - Number(a.media_selecao));
    resultado.push(...blocos);

    return resultado;
}

function renderizarListaJulgadora() {
    const grid = document.getElementById('grid-julgadora');
    if (!grid) return;

    if (!cicloAtivo) {
        const txtProg = document.getElementById('texto-progresso-julgadora');
        const barraProg = document.getElementById('barra-progresso-julgadora');
        if (txtProg) txtProg.textContent = '0 / 0 votados (0%)';
        if (barraProg) barraProg.style.width = '0%';
        grid.innerHTML = htmlAvisoSemCiclo('a Comissão Julgadora');
        return;
    }

    const filtroGrupo = document.getElementById('filtro-julgadora-grupo').value;
    const filtroStatus = document.getElementById('filtro-julgadora-status').value;

    const todosFinalistas = obterFinalistasFase2();
    const votadosPorMim = todosFinalistas.filter(p => minhasAvaliacoesJulgadora[p.participacao_id]).length;
    const pct = todosFinalistas.length > 0 ? Math.round((votadosPorMim / todosFinalistas.length) * 100) : 0;

    document.getElementById('texto-progresso-julgadora').textContent = `${votadosPorMim} / ${todosFinalistas.length} votados (${pct}%)`;
    document.getElementById('barra-progresso-julgadora').style.width = `${pct}%`;

    let lista = todosFinalistas.filter(p => {
        if (filtroGrupo !== 'TODOS') {
            const chave = `${p.categoria === 'BLOCO_PADRAO' ? 'BLOCO' : 'PNR'}_${p.grupo_concorrencia}`;
            if (chave !== filtroGrupo) return false;
        }
        if (filtroStatus === 'PENDENTES' && minhasAvaliacoesJulgadora[p.participacao_id]) return false;
        if (filtroStatus === 'VOTADOS' && !minhasAvaliacoesJulgadora[p.participacao_id]) return false;
        return true;
    });

    if (lista.length === 0) {
        grid.innerHTML = `<div class="col-span-full bg-white p-8 rounded-xl text-center text-slate-500 text-sm border">
            ${cicloAtivo?.fase_atual === 'CADASTRO_E_SELECAO'
                ? 'Aguardando o término da votação de todos os membros obrigatórios da Comissão de Seleção para liberar os imóveis.'
                : 'Nenhum candidato finalista encontrado para este filtro.'}
        </div>`;
        return;
    }

    grid.innerHTML = lista.map(p => {
        const fotos = fotosPorParticipacao[p.participacao_id] || [];
        const capa = fotos.length > 0 ? fotos[0].public_url : null;
        const meuVoto = minhasAvaliacoesJulgadora[p.participacao_id];
        const podeVotar = cicloAtivo.fase_atual === 'JULGAMENTO' || usuarioAtual.perfil === 'admin';
        const isBloco = p.categoria === 'BLOCO_PADRAO';
        const etiquetaBadge = isBloco ? 'BLOCO • ALBATROZ' : `PNR • ${p.grupo_concorrencia}`;

        return `
        <div class="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
            <div class="h-48 bg-slate-200 relative cursor-pointer group"
                 onclick="${fotos.length > 0 ? `abrirLightbox('${p.participacao_id}', 0)` : `abrirGaleriaFotos('${p.participacao_id}', false)`}">
                ${capa
                    ? `<img src="${capa}" class="w-full h-full object-cover group-hover:scale-105 transition duration-300">`
                    : `<div class="w-full h-full flex flex-col items-center justify-center text-slate-400"><i class="fa-solid fa-image text-3xl mb-1"></i><span class="text-xs">Sem fotos anexadas</span></div>`
                }
                <span class="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-md text-[11px] font-bold bg-amber-500 text-blue-950 shadow">
                    ${etiquetaBadge}
                </span>
                <span class="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded bg-black/75 text-white text-xs font-semibold">
                    <i class="fa-solid fa-expand mr-1"></i> ${fotos.length} foto(s)
                </span>
            </div>

            <div class="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                    <div class="flex items-center justify-between gap-2 mb-1">
                        <h3 class="font-bold text-base text-slate-900">${p.identificacao}</h3>
                        ${meuVoto
                            ? `<span class="px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-100 text-emerald-800">Seu Voto: ${Math.round(Number(meuVoto.media_ficha))}</span>`
                            : `<span class="px-2 py-0.5 rounded text-[11px] font-bold bg-amber-100 text-amber-800">Aguardando voto</span>`
                        }
                    </div>
                    <p class="text-xs text-slate-500 mt-1">Média Final Fase 1 (Seleção): <strong>${Number(p.media_selecao).toFixed(2)}</strong></p>
                </div>

                <div class="pt-2 border-t flex gap-2">
                    <button onclick="${fotos.length > 0 ? `abrirLightbox('${p.participacao_id}', 0)` : `abrirGaleriaFotos('${p.participacao_id}', false)`}"
                        class="px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                        <i class="fa-solid fa-images mr-1"></i> Ver Fotos
                    </button>
                    ${podeVotar ? `
                        <button onclick="abrirFichaJulgadora('${p.participacao_id}')"
                            class="flex-1 bg-blue-950 hover:bg-blue-900 text-white py-2 px-3 rounded-lg text-xs font-semibold">
                            <i class="fa-solid fa-gavel mr-1"></i> ${meuVoto ? 'Alterar Voto' : 'Votar (Anexo AD)'}
                        </button>
                    ` : ''}
                </div>
            </div>
        </div>`;
    }).join('');
}

function abrirFichaJulgadora(participacaoId) {
    const p = participacoesCache.find(item => item.participacao_id === participacaoId);
    if (!p) return;

    document.getElementById('ficha-julg-participacao-id').value = participacaoId;
    document.getElementById('ficha-julg-titulo').textContent = p.categoria === 'BLOCO_PADRAO' ? `${p.identificacao} (ALBATROZ)` : `${p.identificacao} (${p.vila})`;
    const voto = minhasAvaliacoesJulgadora[participacaoId] || {};

    const notaArea = voto.area_externa !== undefined && voto.area_externa !== null ? Math.round(Number(voto.area_externa)) : 8;
    const notaEst = voto.estrutura !== undefined && voto.estrutura !== null ? Math.round(Number(voto.estrutura)) : 8;

    sincronizarJulgadora('area-externa', notaArea);
    sincronizarJulgadora('estrutura', notaEst);

    document.getElementById('modal-ficha-julgadora').classList.remove('hidden');
}

function sincronizarJulgadora(quesito, valorBruto) {
    const slider = document.getElementById(`slider-julg-${quesito}`);
    const input = document.getElementById(`julg-${quesito}`);

    if (valorBruto === '') {
        atualizarPreviewJulgadora();
        return;
    }

    let val = parseInt(valorBruto, 10);
    if (isNaN(val)) val = 0;
    if (val < 0) val = 0;
    if (val > 10) val = 10;

    slider.value = val;
    input.value = val;
    atualizarPreviewJulgadora();
}

function atualizarPreviewJulgadora() {
    const a = parseInt(document.getElementById('julg-area-externa').value, 10);
    const e = parseInt(document.getElementById('julg-estrutura').value, 10);
    document.getElementById('ficha-julg-media-preview').textContent = (!isNaN(a) && !isNaN(e)) ? ((a + e) / 2).toFixed(2) : '0.00';
}

document.getElementById('form-ficha-julgadora').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('btn-salvar-ficha-julg');
    btn.disabled = true;

    try {
        const participacaoId = document.getElementById('ficha-julg-participacao-id').value;
        const area_externa = parseInt(document.getElementById('julg-area-externa').value, 10);
        const estrutura = parseInt(document.getElementById('julg-estrutura').value, 10);

        const { error } = await supabaseClient
            .from('avaliacoes_julgadora')
            .upsert({
                participacao_id: participacaoId,
                julgador_id: usuarioAtual.id,
                area_externa,
                estrutura
            }, { onConflict: 'participacao_id,julgador_id' });

        if (error) throw error;

        mostrarToast('Voto da Comissão Julgadora registrado!');
        fecharModal('modal-ficha-julgadora');
        await carregarDadosDoCiclo();
    } catch (err) {
        mostrarToast(err.message || 'Erro ao registrar voto.', 'erro');
    } finally {
        btn.disabled = false;
    }
});

// ==============================================================================
// 8. PAINEL DE PENDÊNCIAS DE VOTAÇÃO (ADMIN, PREFEITO, IMEDIATO E COMANDANTE)
// ==============================================================================
function renderizarPainelPendenciasVotacao() {
    const container = document.getElementById('container-pendencias-votacao');
    if (!container) return;

    if (!cicloAtivo) {
        container.innerHTML = htmlAvisoSemCiclo('as Pendências de Votação');
        return;
    }

    const elegiveis = participacoesCache.filter(p => p.elegivel);
    const finalistas = obterFinalistasFase2();

    const membrosSel = perfisLista.filter(isMembroVotanteSelecaoObrigatorio);
    const membrosJulg = perfisLista.filter(isMembroVotanteJulgadoraObrigatorio);

    const cardsSel = membrosSel.map(m => {
        const alvo = elegiveis.filter(p => p.omr === m.omr);
        const pendentes = alvo.filter(u => !avaliacoesSelecaoCiclo.some(a => a.avaliador_id === m.id && a.participacao_id === u.participacao_id));
        const concluidos = alvo.length - pendentes.length;

        return `
        <div class="p-4 rounded-xl border ${pendentes.length === 0 ? 'bg-emerald-50/60 border-emerald-200' : 'bg-white border-slate-200'} space-y-2">
            <div class="flex items-start justify-between gap-2">
                <div>
                    <p class="font-bold text-sm text-slate-900">${m.posto_graduacao} ${m.nome_guerra}</p>
                    <p class="text-[11px] text-slate-500">${m.funcao_comissao || ''} • OMR ${m.omr}</p>
                </div>
                <span class="px-2.5 py-0.5 rounded-full text-xs font-bold ${pendentes.length === 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">
                    ${concluidos}/${alvo.length} avaliados
                </span>
            </div>
            ${pendentes.length > 0
                ? `<div class="text-xs text-red-700 bg-red-50 p-2 rounded-lg border border-red-100">
                    <strong>Faltam avaliar (${pendentes.length}):</strong> ${pendentes.map(u => `${u.identificacao} (${u.vila})`).join(', ')}
                   </div>`
                : `<p class="text-xs text-emerald-700 font-semibold"><i class="fa-solid fa-circle-check mr-1"></i> Avaliação 100% concluída.</p>`
            }
        </div>`;
    }).join('');

    const cardsJulg = membrosJulg.map(m => {
        const pendentes = finalistas.filter(u => !avaliacoesJulgadoraCiclo.some(a => a.julgador_id === m.id && a.participacao_id === u.participacao_id));
        const concluidos = finalistas.length - pendentes.length;

        return `
        <div class="p-4 rounded-xl border ${pendentes.length === 0 && finalistas.length > 0 ? 'bg-emerald-50/60 border-emerald-200' : 'bg-white border-slate-200'} space-y-2">
            <div class="flex items-start justify-between gap-2">
                <div>
                    <p class="font-bold text-sm text-slate-900">${m.posto_graduacao} ${m.nome_guerra}</p>
                    <p class="text-[11px] text-slate-500">${m.funcao_comissao || ''}</p>
                </div>
                <span class="px-2.5 py-0.5 rounded-full text-xs font-bold ${pendentes.length === 0 && finalistas.length > 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">
                    ${concluidos}/${finalistas.length} votados
                </span>
            </div>
            ${finalistas.length === 0
                ? `<p class="text-xs text-slate-500">Aguardando encerramento da Fase 1 para definição dos finalistas.</p>`
                : pendentes.length > 0
                    ? `<div class="text-xs text-red-700 bg-red-50 p-2 rounded-lg border border-red-100">
                        <strong>Faltam votar (${pendentes.length}):</strong> ${pendentes.map(u => `${u.identificacao} (${u.vila})`).join(', ')}
                       </div>`
                    : `<p class="text-xs text-emerald-700 font-semibold"><i class="fa-solid fa-circle-check mr-1"></i> Votação 100% concluída.</p>`
            }
        </div>`;
    }).join('');

    container.innerHTML = `
        <div class="space-y-3">
            <h3 class="text-sm font-extrabold uppercase tracking-wide text-blue-950 border-l-4 border-amber-500 pl-2.5">
                1. Comissão de Seleção (Fase 1)
            </h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                ${cardsSel || '<p class="text-xs text-slate-500">Nenhum membro obrigatório cadastrado na Comissão de Seleção.</p>'}
            </div>
        </div>

        <div class="space-y-3 pt-2">
            <h3 class="text-sm font-extrabold uppercase tracking-wide text-blue-950 border-l-4 border-blue-900 pl-2.5">
                2. Comissão Julgadora (Fase 2)
            </h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                ${cardsJulg || '<p class="text-xs text-slate-500">Nenhum membro obrigatório cadastrado na Comissão Julgadora.</p>'}
            </div>
        </div>
    `;
}

// ==============================================================================
// 9. GALERIA DE FOTOS E LIGHTBOX COM SETAS DE NAVEGAÇÃO
// ==============================================================================
function abrirGaleriaFotos(participacaoId, permitirUpload) {
    participacaoFotosAtualId = participacaoId;
    const p = participacoesCache.find(item => item.participacao_id === participacaoId);
    document.getElementById('modal-fotos-titulo').textContent = p.categoria === 'BLOCO_PADRAO'
        ? `Fotos: ${p.identificacao} (ALBATROZ)`
        : `Fotos: ${p.identificacao} (${p.vila})`;

    const podeGerenciar = permitirUpload && podeCadastrarImoveis(usuarioAtual);
    const boxUpload = document.getElementById('box-upload-extra');
    if (podeGerenciar) boxUpload.classList.remove('hidden');
    else boxUpload.classList.add('hidden');

    renderizarGridFotosModal(participacaoId, podeGerenciar);
    document.getElementById('modal-fotos').classList.remove('hidden');
}

function renderizarGridFotosModal(participacaoId, podeExcluir) {
    const fotos = fotosPorParticipacao[participacaoId] || [];
    const grid = document.getElementById('galeria-fotos-grid');

    if (fotos.length === 0) {
        grid.innerHTML = '<p class="col-span-full text-center text-sm text-slate-500 py-8">Nenhuma foto enviada para este imóvel/bloco.</p>';
        return;
    }

    grid.innerHTML = fotos.map((f, idx) => `
        <div class="border border-slate-200 rounded-xl overflow-hidden bg-slate-50 relative group cursor-pointer" onclick="abrirLightbox('${participacaoId}', ${idx})">
            <img src="${f.public_url}" class="w-full h-48 object-cover group-hover:scale-105 transition duration-200">
            <span class="absolute bottom-2 left-2 bg-black/70 text-white text-[11px] px-2 py-0.5 rounded">
                <i class="fa-solid fa-magnifying-glass-plus mr-1"></i> Ampliar (${idx + 1}/${fotos.length})
            </span>
            ${podeExcluir ? `
                <button onclick="event.stopPropagation(); excluirFoto('${f.id}', '${f.storage_path}')" title="Excluir foto"
                    class="absolute top-2 right-2 bg-red-600 hover:bg-red-700 text-white w-7 h-7 rounded-full text-xs shadow flex items-center justify-center">
                    <i class="fa-solid fa-trash"></i>
                </button>
            ` : ''}
        </div>
    `).join('');
}

function abrirLightbox(participacaoId, indiceInicial = 0) {
    const fotos = fotosPorParticipacao[participacaoId] || [];
    if (fotos.length === 0) return;

    const p = participacoesCache.find(item => item.participacao_id === participacaoId);
    lightboxFotos = fotos;
    lightboxIndiceAtual = indiceInicial;

    document.getElementById('lightbox-titulo').textContent = p
        ? (p.categoria === 'BLOCO_PADRAO' ? `${p.identificacao} • ALBATROZ` : `${p.identificacao} • ${p.vila}`)
        : 'Fotos do Imóvel';
    atualizarImagemLightbox();
    document.getElementById('modal-lightbox').classList.remove('hidden');
}

function atualizarImagemLightbox() {
    if (lightboxFotos.length === 0) return;
    const fotoAtual = lightboxFotos[lightboxIndiceAtual];
    document.getElementById('lightbox-img').src = fotoAtual.public_url;
    document.getElementById('lightbox-contador').textContent = `Foto ${lightboxIndiceAtual + 1} de ${lightboxFotos.length}`;

    const btnPrev = document.getElementById('btn-lb-prev');
    const btnNext = document.getElementById('btn-lb-next');
    if (lightboxFotos.length <= 1) {
        btnPrev.classList.add('hidden');
        btnNext.classList.add('hidden');
    } else {
        btnPrev.classList.remove('hidden');
        btnNext.classList.remove('hidden');
    }
}

function navegarLightbox(direcao) {
    if (lightboxFotos.length <= 1) return;
    lightboxIndiceAtual = (lightboxIndiceAtual + direcao + lightboxFotos.length) % lightboxFotos.length;
    atualizarImagemLightbox();
}

function configurarAtalhosTecladoLightbox() {
    document.addEventListener('keydown', (e) => {
        const lb = document.getElementById('modal-lightbox');
        if (lb.classList.contains('hidden')) return;

        if (e.key === 'ArrowLeft') navegarLightbox(-1);
        else if (e.key === 'ArrowRight') navegarLightbox(1);
        else if (e.key === 'Escape') fecharModal('modal-lightbox');
    });
}

async function enviarFotosExtrasDireto(fileList) {
    if (!fileList || fileList.length === 0) return;

    const btnCam = document.getElementById('btn-extra-camera');
    const btnArq = document.getElementById('btn-extra-arquivo');
    btnCam.disabled = true;
    btnArq.disabled = true;
    mostrarToast('Otimizando e enviando foto(s)...');

    try {
        await uploadArquivosStorage(participacaoFotosAtualId, fileList);
        document.getElementById('extra-foto-camera').value = '';
        document.getElementById('extra-foto-arquivo').value = '';
        mostrarToast('Foto(s) adicionada(s) com sucesso!');
        await carregarDadosDoCiclo();
        renderizarGridFotosModal(participacaoFotosAtualId, true);
    } catch (err) {
        mostrarToast('Erro ao enviar fotos.', 'erro');
    } finally {
        btnCam.disabled = false;
        btnArq.disabled = false;
    }
}

async function excluirFoto(fotoId, storagePath) {
    if (!confirm('Deseja excluir esta foto?')) return;
    await supabaseClient.storage.from('imoveis-fotos').remove([storagePath]);
    await supabaseClient.from('fotos_participacao').delete().eq('id', fotoId);
    mostrarToast('Foto removida.');
    await carregarDadosDoCiclo();
    renderizarGridFotosModal(participacaoFotosAtualId, true);
}

// ==============================================================================
// 10. APURAÇÃO, RANKING E DESEMPATE
// ==============================================================================
function renderizarRankings() {
    const container = document.getElementById('container-rankings');
    const acoesBox = document.getElementById('acoes-presidente-admin');
    if (!container) return;
    if (acoesBox) acoesBox.innerHTML = '';

    if (!cicloAtivo) {
        container.innerHTML = htmlAvisoSemCiclo('os Resultados e Rankings');
        return;
    }

    const ocultarPermissionario = isPerfilJulgadora();

    if ((usuarioAtual.perfil === 'presidente_julgadora' || usuarioAtual.perfil === 'admin') && cicloAtivo?.fase_atual === 'JULGAMENTO') {
        acoesBox.innerHTML = `
            <button onclick="homologarResultadoFinal()" class="bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-2 rounded-lg text-xs sm:text-sm font-bold shadow flex items-center gap-2">
                <i class="fa-solid fa-award"></i> Homologar Vencedores e Encerrar Ciclo
            </button>`;
    }

    const grupos = [
        { titulo: 'PNR Padrão — Vila Naval Espadarte (Top 3 Vencedores)', cat: 'PNR_PADRAO', grupo: 'ESPADARTE', vagas: 3 },
        { titulo: 'PNR Padrão — Vila Naval Albatroz (Top 3 Vencedores)', cat: 'PNR_PADRAO', grupo: 'ALBATROZ', vagas: 3 },
        { titulo: 'PNR Padrão — Vilas Navais Veleiro / UMI (Top 3 Vencedores)', cat: 'PNR_PADRAO', grupo: 'VELEIRO / UMI', vagas: 3 },
        { titulo: 'PNR Padrão — Vila Naval CIABA (Anual - Top 3 Vencedores)', cat: 'PNR_PADRAO', grupo: 'CIABA', vagas: 3 },
        { titulo: 'Bloco Padrão — Vila Naval Albatroz (1 Bloco Vencedor)', cat: 'BLOCO_PADRAO', grupo: 'ALBATROZ', vagas: 1 }
    ];

    container.innerHTML = grupos.map(g => {
        let itens = participacoesCache
            .filter(p => p.categoria === g.cat && p.grupo_concorrencia === g.grupo && p.elegivel);

        if (ocultarPermissionario) {
            itens = itens.filter(p => p.classificado_fase_2).slice(0, g.cat === 'PNR_PADRAO' ? 5 : 20);
        }

        itens.sort((a, b) => {
            if (Number(b.media_julgadora) !== Number(a.media_julgadora)) return Number(b.media_julgadora) - Number(a.media_julgadora);
            if (b.voto_desempate_presidente !== a.voto_desempate_presidente) return b.voto_desempate_presidente ? 1 : -1;
            return Number(b.media_selecao) - Number(a.media_selecao);
        });

        if (itens.length === 0) return '';

        const contagemNotas = {};
        itens.forEach(i => {
            const nota = Number(i.media_julgadora).toFixed(2);
            if (Number(nota) > 0) contagemNotas[nota] = (contagemNotas[nota] || 0) + 1;
        });

        const linhas = itens.map((item, idx) => {
            const pos = idx + 1;
            const notaJulg = Number(item.media_julgadora).toFixed(2);
            const empatado = Number(notaJulg) > 0 && contagemNotas[notaJulg] > 1;
            const isPresidente = usuarioAtual.perfil === 'presidente_julgadora' || usuarioAtual.perfil === 'admin';
            const vilaExibicao = item.categoria === 'BLOCO_PADRAO' ? 'ALBATROZ' : item.vila;

            let badgeColocacao = `<span class="font-bold text-slate-600">${pos}º</span>`;
            if (item.colocacao_final) {
                const premioTxt = g.cat === 'BLOCO_PADRAO'
                    ? '1º LUGAR (BLOCO PADRÃO)'
                    : `${item.colocacao_final}º LUGAR (+${item.colocacao_final === 1 ? 6 : item.colocacao_final === 2 ? 4 : 2} meses)`;
                badgeColocacao = `<span class="px-2.5 py-1 rounded-full text-xs font-extrabold bg-amber-400 text-blue-950"><i class="fa-solid fa-trophy mr-1"></i>${premioTxt}</span>`;
            }

            return `
            <tr class="${item.colocacao_final ? 'bg-amber-100/90' : 'hover:bg-slate-50'}">
                <td class="p-3">${badgeColocacao}</td>
                <td class="p-3 font-bold text-slate-900">${item.identificacao} <span class="text-xs font-normal text-slate-500">(${vilaExibicao})</span></td>
                ${!ocultarPermissionario ? `<td class="p-3 text-xs text-slate-600">${item.categoria !== 'BLOCO_PADRAO' && item.permissionario_nome ? `${item.permissionario_posto || ''} ${item.permissionario_nome}` : '—'}</td>` : ''}
                <td class="p-3 text-center font-semibold text-slate-700">${Number(item.media_selecao).toFixed(2)} <span class="text-[11px] text-slate-400">(${item.qtd_avaliadores_selecao})</span></td>
                <td class="p-3 text-center">
                    ${item.classificado_fase_2
                        ? `<span class="font-extrabold text-blue-950 text-base">${notaJulg}</span> <span class="text-[11px] text-slate-400">(${item.qtd_votos_julgadora})</span>`
                        : '<span class="text-xs text-slate-400">Não classificado</span>'}
                    ${item.voto_desempate_presidente ? '<span class="block text-[10px] font-bold text-emerald-700">★ Desempate Presidente</span>' : ''}
                </td>
                <td class="p-3 text-right">
                    ${empatado && isPresidente && cicloAtivo.fase_atual === 'JULGAMENTO' ? `
                        <button onclick="aplicarDesempatePresidente('${item.participacao_id}')"
                            class="px-2.5 py-1 rounded bg-amber-500 hover:bg-amber-600 text-blue-950 text-xs font-bold">
                            <i class="fa-solid fa-scale-balanced mr-1"></i> Voto Desempate
                        </button>
                    ` : ''}
                </td>
            </tr>`;
        }).join('');

        return `
        <div class="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div class="bg-blue-950 text-white px-5 py-3 font-bold text-sm flex justify-between items-center">
                <span>${g.titulo}</span>
                <span class="text-xs text-amber-300 font-normal">Vagas de premiação: ${g.vagas}</span>
            </div>
            <div class="overflow-x-auto">
                <table class="w-full text-left border-collapse text-sm">
                    <thead>
                        <tr class="bg-slate-100 text-slate-600 text-xs uppercase border-b">
                            <th class="p-3">Posição</th>
                            <th class="p-3">Imóvel / Bloco</th>
                            ${!ocultarPermissionario ? '<th class="p-3">Permissionário</th>' : ''}
                            <th class="p-3 text-center">Média Final Seleção</th>
                            <th class="p-3 text-center">Média Final Julgadora</th>
                            <th class="p-3 text-right">Ação</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-200">${linhas}</tbody>
                </table>
            </div>
        </div>`;
    }).join('');
}

async function aplicarDesempatePresidente(participacaoId) {
    if (!confirm('Confirma o voto de desempate do Presidente da Comissão Julgadora para este candidato?')) return;
    const { error } = await supabaseClient.from('participacoes').update({ voto_desempate_presidente: true }).eq('id', participacaoId);
    if (error) return mostrarToast('Erro ao registrar voto de desempate.', 'erro');
    mostrarToast('Voto de desempate aplicado!');
    await carregarDadosDoCiclo();
}

async function homologarResultadoFinal() {
    if (!confirm('ATENÇÃO: Esta ação gravará a classificação final dos vencedores (1º ao 3º PNR e 1º Bloco), aplicará o bloqueio automático para o próximo ciclo e encerrará este concurso. Deseja prosseguir?')) return;

    try {
        const grupos = [
            { cat: 'PNR_PADRAO', grupo: 'ESPADARTE', vagas: 3 },
            { cat: 'PNR_PADRAO', grupo: 'ALBATROZ', vagas: 3 },
            { cat: 'PNR_PADRAO', grupo: 'VELEIRO / UMI', vagas: 3 },
            { cat: 'PNR_PADRAO', grupo: 'CIABA', vagas: 3 },
            { cat: 'BLOCO_PADRAO', grupo: 'ALBATROZ', vagas: 1 }
        ];

        for (const g of grupos) {
            const vencedores = participacoesCache
                .filter(p => p.categoria === g.cat && p.grupo_concorrencia === g.grupo && p.elegivel && p.classificado_fase_2)
                .sort((a, b) => {
                    if (Number(b.media_julgadora) !== Number(a.media_julgadora)) return Number(b.media_julgadora) - Number(a.media_julgadora);
                    if (b.voto_desempate_presidente !== a.voto_desempate_presidente) return b.voto_desempate_presidente ? 1 : -1;
                    return Number(b.media_selecao) - Number(a.media_selecao);
                })
                .slice(0, g.vagas);

            for (let i = 0; i < vencedores.length; i++) {
                await supabaseClient.from('participacoes').update({ colocacao_final: i + 1 }).eq('id', vencedores[i].participacao_id);
            }
        }

        await supabaseClient.from('ciclos').update({ fase_atual: 'ENCERRADO' }).eq('id', cicloAtivo.id);
        mostrarToast('Resultados homologados e ciclo encerrado com sucesso!');
        await carregarCiclos();
    } catch (err) {
        mostrarToast('Erro ao homologar resultado.', 'erro');
    }
}

// ==============================================================================
// 11. RELATÓRIOS HISTÓRICOS (ADMIN, PREFEITO, IMEDIATO E COMANDANTE DA OMR)
// ==============================================================================
function gerarRelatorioHistorico() {
    const cicloFiltro = document.getElementById('rel-ciclo').value;
    const catFiltro = document.getElementById('rel-categoria').value;
    const vilaFiltro = document.getElementById('rel-vila').value;
    const statusFiltro = document.getElementById('rel-filtro-status').value;

    const subMap = {
        VENCEDORES: 'Relação Oficial de Unidades Vencedoras Premiado(a)s',
        CANDIDATOS: 'Relação de Unidades Selecionadas como Candidatas (Top 5 / Fase 2)',
        TODOS: 'Relação Geral de Unidades Inspecionadas (Fase 1 e Fase 2)'
    };
    document.getElementById('rel-subtitulo-documento').textContent = `${subMap[statusFiltro]} • Referência: NORDINAVNORTE 02.4-01D`;

    let dados = todosResultadosHistoricos.filter(r => {
        if (cicloFiltro !== 'TODOS' && r.ciclo_id !== cicloFiltro) return false;
        if (catFiltro !== 'TODOS' && r.categoria !== catFiltro) return false;
        if (vilaFiltro !== 'TODAS' && r.vila !== vilaFiltro) return false;
        if (statusFiltro === 'VENCEDORES' && !r.colocacao_final) return false;
        if (statusFiltro === 'CANDIDATOS' && !r.classificado_fase_2) return false;
        return true;
    });

    dados.sort((a, b) => {
        if (a.ciclo_descricao !== b.ciclo_descricao) return b.ciclo_descricao.localeCompare(a.ciclo_descricao);
        if ((a.colocacao_final || 99) !== (b.colocacao_final || 99)) return (a.colocacao_final || 99) - (b.colocacao_final || 99);
        return Number(b.media_julgadora || b.media_selecao) - Number(a.media_julgadora || a.media_selecao);
    });

    const container = document.getElementById('rel-conteudo-tabelas');
    if (dados.length === 0) {
        container.innerHTML = '<p class="text-center text-sm text-slate-500 py-8">Nenhum registro encontrado para os filtros selecionados.</p>';
        return;
    }

    container.innerHTML = `
        <table class="w-full text-left border-collapse text-xs border border-slate-300">
            <thead>
                <tr class="bg-slate-200 text-slate-900 uppercase border-b border-slate-400">
                    <th class="p-2.5 border border-slate-300">Ciclo</th>
                    <th class="p-2.5 border border-slate-300">Categoria / Vila</th>
                    <th class="p-2.5 border border-slate-300">Imóvel / Bloco</th>
                    <th class="p-2.5 border border-slate-300">Permissionário</th>
                    <th class="p-2.5 border border-slate-300 text-center">Média Seleção</th>
                    <th class="p-2.5 border border-slate-300 text-center">Média Julgadora</th>
                    <th class="p-2.5 border border-slate-300 text-center">Resultado / Benefício</th>
                </tr>
            </thead>
            <tbody>
                ${dados.map(d => {
                    const isBloco = d.categoria === 'BLOCO_PADRAO';
                    let resultadoTxt = 'Inspecionado';
                    if (d.colocacao_final) {
                        resultadoTxt = isBloco
                            ? '1º LUGAR (BLOCO PADRÃO)'
                            : `${d.colocacao_final}º LUGAR (+${d.colocacao_final === 1 ? 6 : d.colocacao_final === 2 ? 4 : 2} meses)`;
                    } else if (d.classificado_fase_2) {
                        resultadoTxt = 'Candidato (Top 5)';
                    } else if (!d.elegivel) {
                        resultadoTxt = 'Impedido';
                    }

                    return `
                    <tr class="${d.colocacao_final ? 'bg-amber-50/60 font-semibold' : ''}">
                        <td class="p-2 border border-slate-300">${d.ciclo_descricao}</td>
                        <td class="p-2 border border-slate-300">${isBloco ? 'BLOCO • ALBATROZ' : `PNR • ${d.vila}`}</td>
                        <td class="p-2 border border-slate-300 font-bold">${d.identificacao}</td>
                        <td class="p-2 border border-slate-300">${!isBloco && d.permissionario_nome ? `${d.permissionario_posto || ''} ${d.permissionario_nome}` : 'Área Comum / Bloco'}</td>
                        <td class="p-2 border border-slate-300 text-center">${Number(d.media_selecao).toFixed(2)}</td>
                        <td class="p-2 border border-slate-300 text-center">${d.classificado_fase_2 ? Number(d.media_julgadora).toFixed(2) : '—'}</td>
                        <td class="p-2 border border-slate-300 text-center font-bold">${resultadoTxt}</td>
                    </tr>`;
                }).join('')}
            </tbody>
        </table>
    `;
}

// ==============================================================================
// 12. CONTROLES DE CICLO, IMPEDIMENTOS E VENCEDORES ANTERIORES (ADMIN)
// ==============================================================================
document.getElementById('form-novo-ciclo').addEventListener('submit', async (e) => {
    e.preventDefault();
    const ano = parseInt(document.getElementById('ciclo-ano').value);
    const semestre = parseInt(document.getElementById('ciclo-semestre').value);
    const cicloAnterior = document.getElementById('ciclo-anterior').value || null;
    const descricao = `${semestre}º Semestre / ${ano}`;

    const { error } = await supabaseClient.from('ciclos').insert({
        ano,
        semestre,
        descricao,
        ciclo_anterior_id: cicloAnterior
    });

    if (error) return mostrarToast(error.message || 'Erro ao criar ciclo.', 'erro');
    mostrarToast(`Ciclo "${descricao}" criado!`);
    await carregarCiclos();
});

function renderizarPainelAdmin() {
    const txtFase = document.getElementById('texto-fase-admin');
    const btnsFase = document.getElementById('botoes-fase-admin');
    const tbodyImp = document.getElementById('tbody-impedimentos');
    const painelQuorum = document.getElementById('painel-quorum-comissoes');

    if (!cicloAtivo) {
        if (txtFase) {
            txtFase.innerHTML = '<span class="text-amber-700 font-semibold"><i class="fa-solid fa-circle-info mr-1"></i> Não existe nenhum ciclo ativo no momento.</span> Crie um novo ciclo ao lado para iniciar o período de cadastramento e votação.';
        }
        if (btnsFase) btnsFase.innerHTML = '';
        if (painelQuorum) {
            painelQuorum.innerHTML = '<p class="text-xs text-slate-500 italic">O quórum das comissões será exibido automaticamente assim que um ciclo for criado.</p>';
        }
        if (tbodyImp) {
            tbodyImp.innerHTML = '<tr><td colspan="5" class="p-4 text-center text-xs text-slate-500">Nenhum ciclo ativo para listar imóveis impedidos.</td></tr>';
        }
        return;
    }

    if (cicloAtivo.fase_atual === 'CADASTRO_E_SELECAO') {
        txtFase.textContent = 'Fase 1 em andamento: Liberação automática para a Julgadora quando todos os membros obrigatórios votarem.';
        btnsFase.innerHTML = `
            <button onclick="encerrarFase1EClassificarTop5()" class="bg-amber-500 hover:bg-amber-600 text-blue-950 font-bold px-4 py-2 rounded-lg text-xs shadow">
                <i class="fa-solid fa-forward-step mr-1"></i> Forçar Encerramento da Fase 1 e Classificar Top 5
            </button>
            <button onclick="encerrarCicloComoHistorico()" class="bg-slate-700 hover:bg-slate-800 text-white font-semibold px-3 py-2 rounded-lg text-xs">
                <i class="fa-solid fa-box-archive mr-1"></i> Encerrar como Histórico
            </button>`;
    } else if (cicloAtivo.fase_atual === 'JULGAMENTO') {
        txtFase.textContent = 'Fase 2 em andamento: Comissão Julgadora votando nos Top 5 de cada vila.';
        btnsFase.innerHTML = `
            <button onclick="alterarFaseCiclo('CADASTRO_E_SELECAO')" class="bg-slate-600 hover:bg-slate-700 text-white font-semibold px-3 py-2 rounded-lg text-xs">
                Reabrir Fase 1
            </button>`;
    } else {
        txtFase.textContent = 'Ciclo Encerrado e Homologado.';
        btnsFase.innerHTML = '';
    }

    tbodyImp.innerHTML = participacoesCache.map(p => `
        <tr>
            <td class="p-3 text-xs font-semibold">${p.categoria === 'BLOCO_PADRAO' ? 'BLOCO • ALBATROZ' : `PNR • ${p.vila}`}</td>
            <td class="p-3 font-bold">${p.identificacao}</td>
            <td class="p-3 text-xs text-slate-600">${p.categoria !== 'BLOCO_PADRAO' && p.permissionario_nome ? p.permissionario_nome : '—'}</td>
            <td class="p-3 text-xs">
                ${p.bloqueado_vencedor_anterior
                    ? `<span class="text-red-600 font-bold mr-2">Sim (Bloqueado)</span>
                       <button onclick="alternarBloqueioVencedorAnterior('${p.participacao_id}', false)" class="text-[11px] underline text-slate-500 hover:text-slate-800">Desbloquear</button>`
                    : `<span class="text-slate-500 mr-2">Não</span>
                       <button onclick="alternarBloqueioVencedorAnterior('${p.participacao_id}', true)" class="text-[11px] underline text-amber-700 hover:text-amber-900">Bloquear</button>`
                }
            </td>
            <td class="p-3 text-center">
                <input type="checkbox" ${p.notificado_ultimos_6m ? 'checked' : ''}
                    onchange="alternarNotificacao6m('${p.participacao_id}', this.checked)"
                    class="w-4 h-4 accent-red-600 cursor-pointer">
            </td>
        </tr>
    `).join('');
}

async function encerrarCicloComoHistorico() {
    if (!cicloAtivo) return;
    if (!confirm(`Deseja encerrar o ciclo "${cicloAtivo.descricao}" como Histórico? Use esta opção apenas para ciclos passados onde os vencedores são lançados manualmente.`)) return;
    await alterarFaseCiclo('ENCERRADO');
    mostrarToast(`Ciclo "${cicloAtivo.descricao}" encerrado como histórico.`);
}

async function alternarBloqueioVencedorAnterior(participacaoId, bloquear) {
    const { error } = await supabaseClient
        .from('participacoes')
        .update({
            bloqueado_vencedor_anterior: bloquear,
            motivo_bloqueio: bloquear ? 'Vencedor do ciclo anterior (lançamento manual).' : null
        })
        .eq('id', participacaoId);

    if (error) return mostrarToast('Erro ao atualizar bloqueio de vencedor anterior.', 'erro');
    mostrarToast(bloquear ? 'Unidade bloqueada como vencedora anterior.' : 'Bloqueio removido.');
    await carregarDadosDoCiclo();
}

async function alternarNotificacao6m(participacaoId, marcado) {
    const { error } = await supabaseClient
        .from('participacoes')
        .update({
            notificado_ultimos_6m: marcado,
            motivo_bloqueio: marcado ? 'Unidade notificada pela OMR nos últimos 6 meses.' : null
        })
        .eq('id', participacaoId);

    if (error) return mostrarToast('Erro ao atualizar status de notificação.', 'erro');
    mostrarToast(marcado ? 'Unidade impedida por notificação.' : 'Impedimento removido.');
    await carregarDadosDoCiclo();
}

async function encerrarFase1EClassificarTop5() {
    if (!confirm('Deseja encerrar manualmente a Fase 1 e liberar os Top 5 por vila e Blocos para a Comissão Julgadora?')) return;
    await executarClassificacaoTop5ELiberarJulgadora(false);
}

async function alterarFaseCiclo(novaFase) {
    await supabaseClient.from('ciclos').update({ fase_atual: novaFase }).eq('id', cicloAtivo.id);
    await carregarCiclos();
}

// --- Modal: Cadastrar Vencedor do Ciclo Anterior (Manual / Histórico) ---
function abrirModalVencedorAnterior() {
    if (ciclosLista.length === 0) {
        mostrarToast('Crie primeiro o ciclo (ex: 2º Semestre / 2025) para poder registrar os vencedores.', 'erro');
        return;
    }

    const selectCiclo = document.getElementById('va-ciclo-id');
    selectCiclo.innerHTML = '';
    ciclosLista.forEach(c => {
        selectCiclo.add(new Option(`${c.descricao} (${c.fase_atual === 'ENCERRADO' ? 'Encerrado' : 'Aberto'})`, c.id));
    });

    if (cicloAtivo?.ciclo_anterior_id) {
        selectCiclo.value = cicloAtivo.ciclo_anterior_id;
    } else if (cicloAtivo) {
        selectCiclo.value = cicloAtivo.id;
    }

    document.getElementById('form-vencedor-anterior').reset();
    ajustarModalVencedorAnterior();
    document.getElementById('modal-vencedor-anterior').classList.remove('hidden');
}

function ajustarModalVencedorAnterior() {
    const cat = document.getElementById('va-categoria').value;
    const vilaSelect = document.getElementById('va-vila');
    const grupoPerm = document.getElementById('grupo-va-permissionario');
    const lblId = document.getElementById('lbl-va-identificacao');
    const colocacaoSelect = document.getElementById('va-colocacao');

    if (cat === 'BLOCO_PADRAO') {
        vilaSelect.value = 'ALBATROZ';
        vilaSelect.disabled = true;
        grupoPerm.classList.add('hidden');
        lblId.textContent = 'Identificação do Bloco';
        colocacaoSelect.value = '1';
        colocacaoSelect.disabled = true;
    } else {
        vilaSelect.disabled = false;
        grupoPerm.classList.remove('hidden');
        lblId.textContent = 'Identificação do PNR';
        colocacaoSelect.disabled = false;
    }
}

document.getElementById('form-vencedor-anterior').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('btn-salvar-va');
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Salvando...';

    try {
        const cicloId = document.getElementById('va-ciclo-id').value;
        const categoria = document.getElementById('va-categoria').value;
        const vila = categoria === 'BLOCO_PADRAO' ? 'ALBATROZ' : document.getElementById('va-vila').value;
        const omr = vila === 'CIABA' ? 'CIABA' : 'BNVC';
        const identificacao = document.getElementById('va-identificacao').value.trim();
        const colocacao = parseInt(document.getElementById('va-colocacao').value, 10);
        const permPosto = categoria === 'PNR_PADRAO' ? (document.getElementById('va-perm-posto').value.trim().toUpperCase() || null) : null;
        const permNome = categoria === 'PNR_PADRAO' ? (document.getElementById('va-perm-nome').value.trim() || null) : null;

        // 1. Garante que o imóvel exista na tabela imoveis
        const { data: imovelData, error: imovelErr } = await supabaseClient
            .from('imoveis')
            .upsert({
                categoria,
                vila,
                omr,
                identificacao,
                permissionario_posto: permPosto,
                permissionario_nome: permNome
            }, { onConflict: 'vila,identificacao' })
            .select()
            .single();

        if (imovelErr) throw imovelErr;

        // 2. Insere ou atualiza a participação no ciclo como vencedor homologado
        const { data: partExistente } = await supabaseClient
            .from('participacoes')
            .select('id')
            .eq('ciclo_id', cicloId)
            .eq('imovel_id', imovelData.id)
            .maybeSingle();

        if (partExistente?.id) {
            const { error: upErr } = await supabaseClient
                .from('participacoes')
                .update({
                    classificado_fase_2: true,
                    colocacao_final: colocacao
                })
                .eq('id', partExistente.id);
            if (upErr) throw upErr;
        } else {
            const { error: inErr } = await supabaseClient
                .from('participacoes')
                .insert({
                    ciclo_id: cicloId,
                    imovel_id: imovelData.id,
                    cadastrado_por: usuarioAtual.id,
                    classificado_fase_2: true,
                    colocacao_final: colocacao
                });
            if (inErr) throw inErr;
        }

        mostrarToast(`Vencedor (${colocacao}º lugar) "${identificacao}" registrado com sucesso!`);
        fecharModal('modal-vencedor-anterior');
        await carregarDadosDoCiclo();
    } catch (err) {
        mostrarToast(err.message || 'Erro ao cadastrar vencedor anterior.', 'erro');
    } finally {
        btn.disabled = false;
        btn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Salvar Vencedor';
    }
});
