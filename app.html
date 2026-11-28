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

let usuarioAtual = null;
let ciclosLista = [];
let cicloAtivo = null;
let participacoesCache = [];
let minhasAvaliacoesSelecao = {};
let minhasAvaliacoesJulgadora = {};
let fotosPorParticipacao = {};
let participacaoFotosAtualId = null;

// Inicialização
document.addEventListener('DOMContentLoaded', async () => {
    usuarioAtual = await AuthService.obterUsuarioLogado(true);
    if (!usuarioAtual) return;

    configurarCabecalhoEAbas();
    await carregarCiclos();
});

function mostrarToast(msg, tipo = 'sucesso') {
    const toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.className = `fixed bottom-5 right-5 z-50 max-w-sm px-4 py-3 rounded-xl shadow-2xl text-sm font-semibold text-white ${
        tipo === 'erro' ? 'bg-red-600' : 'bg-emerald-600'
    }`;
    toast.classList.remove('hidden');
    setTimeout(() => toast.classList.add('hidden'), 4000);
}

function fecharModal(id) {
    document.getElementById(id).classList.add('hidden');
}

// ==============================================================================
// 1. CONTROLE DE PERFIS E NAVEGAÇÃO
// ==============================================================================
function configurarCabecalhoEAbas() {
    document.getElementById('user-nome-guerra').textContent = `${usuarioAtual.posto_graduacao} ${usuarioAtual.nome_guerra}`;
    const labelsPerfil = {
        admin: 'Administrador',
        comissao_selecao: `Comissão de Seleção (${usuarioAtual.omr})`,
        comissao_julgadora: 'Comissão Julgadora',
        presidente_julgadora: 'Presidente da Comissão Julgadora'
    };
    document.getElementById('user-perfil-badge').textContent = labelsPerfil[usuarioAtual.perfil] || usuarioAtual.perfil;

    const p = usuarioAtual.perfil;
    const btnSelecao = document.querySelector('[data-tab="tab-selecao"]');
    const btnJulgadora = document.querySelector('[data-tab="tab-julgadora"]');
    const btnAdmin = document.querySelector('[data-tab="tab-admin"]');

    if (p === 'admin' || p === 'comissao_selecao') btnSelecao.classList.remove('hidden');
    if (p === 'admin' || p === 'comissao_julgadora' || p === 'presidente_julgadora') btnJulgadora.classList.remove('hidden');
    if (p === 'admin') btnAdmin.classList.remove('hidden');

    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => ativarAba(btn.dataset.tab));
    });

    // Aba inicial padrão conforme perfil
    if (p === 'comissao_selecao') ativarAba('tab-selecao');
    else if (p === 'comissao_julgadora' || p === 'presidente_julgadora') ativarAba('tab-julgadora');
    else ativarAba('tab-resultados');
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

    selectCiclo.innerHTML = '';
    selectAnterior.innerHTML = '<option value="">Nenhum</option>';

    if (ciclosLista.length === 0) {
        selectCiclo.innerHTML = '<option value="">Nenhum ciclo criado</option>';
        document.getElementById('header-subtitulo').textContent = 'Aguardando criação de ciclo pelo Administrador';
        if (usuarioAtual.perfil === 'admin') {
            ativarAba('tab-admin');
            await carregarUsuariosAdmin();
        }
        return;
    }

    ciclosLista.forEach(c => {
        const opt = new Option(c.descricao, c.id);
        selectCiclo.add(opt);
        selectAnterior.add(new Option(c.descricao, c.id));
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

    // Controla visibilidade do botão de novo cadastro conforme fase
    const btnNovo = document.getElementById('btn-novo-imovel');
    if (cicloAtivo.fase_atual === 'CADASTRO_E_SELECAO' || usuarioAtual.perfil === 'admin') {
        btnNovo.classList.remove('hidden');
    } else {
        btnNovo.classList.add('hidden');
    }

    await carregarDadosDoCiclo();
}

async function carregarDadosDoCiclo() {
    // 1. View consolidada de participações e médias
    const { data: resData } = await supabaseClient
        .from('vw_resultados_consolidados')
        .select('*')
        .eq('ciclo_id', cicloAtivo.id)
        .order('identificacao', { ascending: true });

    participacoesCache = resData || [];

    // 2. Minhas avaliações da Fase 1
    const { data: selData } = await supabaseClient
        .from('avaliacoes_selecao')
        .select('*')
        .eq('avaliador_id', usuarioAtual.id);

    minhasAvaliacoesSelecao = {};
    (selData || []).forEach(a => { minhasAvaliacoesSelecao[a.participacao_id] = a; });

    // 3. Minhas avaliações da Fase 2
    const { data: julgData } = await supabaseClient
        .from('avaliacoes_julgadora')
        .select('*')
        .eq('julgador_id', usuarioAtual.id);

    minhasAvaliacoesJulgadora = {};
    (julgData || []).forEach(a => { minhasAvaliacoesJulgadora[a.participacao_id] = a; });

    // 4. Fotos das participações
    const idsPart = participacoesCache.map(p => p.participacao_id);
    fotosPorParticipacao = {};
    if (idsPart.length > 0) {
        const { data: fotosData } = await supabaseClient
            .from('fotos_participacao')
            .select('*')
            .in('participacao_id', idsPart)
            .order('criado_em', { ascending: true });

        (fotosData || []).forEach(f => {
            if (!fotosPorParticipacao[f.participacao_id]) fotosPorParticipacao[f.participacao_id] = [];
            fotosPorParticipacao[f.participacao_id].push(f);
        });
    }

    renderizarListaSelecao();
    renderizarListaJulgadora();
    renderizarRankings();
    if (usuarioAtual.perfil === 'admin') {
        renderizarPainelAdmin();
        await carregarUsuariosAdmin();
    }
}

// ==============================================================================
// 3. FASE 1: COMISSÃO DE SELEÇÃO (CADASTRO, FOTOS E ANEXOS AB/AC)
// ==============================================================================
function abrirModalImovel() {
    document.getElementById('form-cadastro-imovel').reset();
    ajustarFormularioCategoria();
    document.getElementById('modal-imovel').classList.remove('hidden');
}

function ajustarFormularioCategoria() {
    const cat = document.getElementById('cad-categoria').value;
    const selectVila = document.getElementById('cad-vila');
    const grupoPerm = document.getElementById('grupo-permissionario');
    const lblId = document.getElementById('lbl-identificacao');

    selectVila.innerHTML = '';

    if (cat === 'BLOCO_PADRAO') {
        // Norma 19.2 b): Exclusivamente Vila Naval Albatroz (BNVC)
        if (usuarioAtual.perfil !== 'admin' && usuarioAtual.omr !== 'BNVC') {
            mostrarToast('Apenas a comissão da BNVC avalia Blocos na Vila Albatroz.', 'erro');
            document.getElementById('cad-categoria').value = 'PNR_PADRAO';
            return ajustarFormularioCategoria();
        }
        selectVila.add(new Option('Vila Naval Albatroz', 'ALBATROZ'));
        grupoPerm.classList.add('hidden');
        lblId.textContent = 'Identificação do Bloco (Ex: Bloco Alfa, Bloco Bravo...)';
    } else {
        grupoPerm.classList.remove('hidden');
        lblId.textContent = 'Identificação do PNR (Ex: Casa 12 - Rua A)';

        const vilasBNVC = [
            ['ESPADARTE', 'Vila Naval Espadarte'],
            ['ALBATROZ', 'Vila Naval Albatroz'],
            ['VELEIRO', 'Vila Naval Veleiro'],
            ['UMI', 'Vila Naval UMI']
        ];

        if (usuarioAtual.perfil === 'admin' || usuarioAtual.omr === 'BNVC') {
            vilasBNVC.forEach(([val, txt]) => selectVila.add(new Option(txt, val)));
        }
        if ((usuarioAtual.perfil === 'admin' || usuarioAtual.omr === 'CIABA') && cicloAtivo?.semestre === 1) {
            selectVila.add(new Option('Vila Naval CIABA (Anual)', 'CIABA'));
        }
    }
}

document.getElementById('form-cadastro-imovel').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('btn-salvar-imovel');
    btn.disabled = true;
    btn.textContent = 'Salvando...';

    try {
        const categoria = document.getElementById('cad-categoria').value;
        const vila = document.getElementById('cad-vila').value;
        const omr = vila === 'CIABA' ? 'CIABA' : 'BNVC';
        const identificacao = document.getElementById('cad-identificacao').value.trim();
        const permPosto = categoria === 'PNR_PADRAO' ? document.getElementById('cad-perm-posto').value.trim() : null;
        const permNome = categoria === 'PNR_PADRAO' ? document.getElementById('cad-perm-nome').value.trim() : null;

        // 1. Insere ou recupera imóvel base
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

        // 2. Insere participação no ciclo atual (Trigger verifica bloqueio de vencedor anterior e CIABA anual)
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

        // 3. Upload de fotos, se houver
        const arquivos = document.getElementById('cad-fotos').files;
        if (arquivos.length > 0) {
            await uploadArquivosStorage(partData.id, arquivos);
        }

        mostrarToast('Imóvel/Bloco cadastrado no ciclo com sucesso!');
        fecharModal('modal-imovel');
        await carregarDadosDoCiclo();
    } catch (err) {
        mostrarToast(err.message || 'Erro ao cadastrar imóvel.', 'erro');
    } finally {
        btn.disabled = false;
        btn.textContent = 'Salvar Cadastro';
    }
});

async function uploadArquivosStorage(participacaoId, fileList) {
    for (const file of fileList) {
        const ext = file.name.split('.').pop();
        const fileName = `${cicloAtivo.id}/${participacaoId}/${Date.now()}_${Math.random().toString(36).slice(2, 7)}.${ext}`;

        const { error: upErr } = await supabaseClient.storage
            .from('imoveis-fotos')
            .upload(fileName, file);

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

function renderizarListaSelecao() {
    const grid = document.getElementById('grid-selecao');
    const catFiltro = document.getElementById('filtro-selecao-categoria').value;
    const vilaFiltro = document.getElementById('filtro-selecao-vila').value;

    let lista = participacoesCache.filter(p => {
        if (usuarioAtual.perfil === 'comissao_selecao' && p.omr !== usuarioAtual.omr) return false;
        if (catFiltro !== 'TODOS' && p.categoria !== catFiltro) return false;
        if (vilaFiltro !== 'TODAS' && p.vila !== vilaFiltro) return false;
        return true;
    });

    if (lista.length === 0) {
        grid.innerHTML = '<div class="col-span-full bg-white p-8 rounded-xl text-center text-slate-500 text-sm border">Nenhum imóvel/bloco cadastrado para este filtro.</div>';
        return;
    }

    grid.innerHTML = lista.map(p => {
        const fotos = fotosPorParticipacao[p.participacao_id] || [];
        const capa = fotos.length > 0 ? fotos[0].public_url : null;
        const minhaAval = minhasAvaliacoesSelecao[p.participacao_id];
        const podeAvaliar = (cicloAtivo.fase_atual === 'CADASTRO_E_SELECAO' || usuarioAtual.perfil === 'admin') && p.elegivel;

        let statusHtml = '';
        if (!p.elegivel) {
            statusHtml = `<span class="px-2 py-0.5 rounded text-[11px] font-bold bg-red-100 text-red-800"><i class="fa-solid fa-ban mr-1"></i>Impedido (${p.notificado_ultimos_6m ? 'Notificado' : 'Vencedor Ant.'})</span>`;
        } else if (minhaAval) {
            statusHtml = `<span class="px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-100 text-emerald-800"><i class="fa-solid fa-check mr-1"></i>Minha Nota: ${Number(minhaAval.media_ficha).toFixed(2)}</span>`;
        } else {
            statusHtml = `<span class="px-2 py-0.5 rounded text-[11px] font-bold bg-amber-100 text-amber-800">Pendente sua avaliação</span>`;
        }

        return `
        <div class="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
            <div class="h-44 bg-slate-200 relative cursor-pointer group" onclick="abrirGaleriaFotos('${p.participacao_id}', true)">
                ${capa
                    ? `<img src="${capa}" class="w-full h-full object-cover group-hover:scale-105 transition duration-300">`
                    : `<div class="w-full h-full flex flex-col items-center justify-center text-slate-400"><i class="fa-solid fa-camera text-3xl mb-1"></i><span class="text-xs">Sem fotos (Clique para enviar)</span></div>`
                }
                <span class="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-md text-[11px] font-bold bg-blue-950/90 text-white">
                    ${p.categoria === 'BLOCO_PADRAO' ? 'BLOCO PADRÃO' : 'PNR PADRÃO'} • ${p.vila}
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
                    ${p.permissionario_nome ? `<p class="text-xs text-slate-600"><i class="fa-solid fa-user mr-1 text-slate-400"></i> ${p.permissionario_posto || ''} ${p.permissionario_nome}</p>` : ''}
                    <p class="text-xs text-slate-500 mt-1">Média Geral Comissão (${p.qtd_avaliadores_selecao} aval.): <strong>${Number(p.media_selecao).toFixed(2)}</strong></p>
                </div>

                <div class="pt-2 border-t flex gap-2">
                    <button onclick="abrirGaleriaFotos('${p.participacao_id}', true)"
                        class="px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                        <i class="fa-solid fa-camera"></i> Fotos
                    </button>
                    ${podeAvaliar ? `
                        <button onclick="abrirFichaSelecao('${p.participacao_id}')"
                            class="flex-1 bg-blue-950 hover:bg-blue-900 text-white py-2 px-3 rounded-lg text-xs font-semibold">
                            <i class="fa-solid fa-clipboard-list mr-1"></i> ${minhaAval ? 'Editar Avaliação' : 'Preencher Ficha'}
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
    document.getElementById('ficha-sel-titulo').textContent = `${p.identificacao} (${p.vila})`;

    const itens = isBloco ? ITENS_ANEXO_AC_BLOCO : ITENS_ANEXO_AB_PNR;
    const avalAnterior = minhasAvaliacoesSelecao[participacaoId] || {};
    document.getElementById('ficha-sel-obs').value = avalAnterior.observacoes || '';

    const container = document.getElementById('lista-itens-selecao');
    container.innerHTML = itens.map((texto, idx) => {
        const num = String(idx + 1).padStart(2, '0');
        const campo = `item_${num}`;
        const valorSalvo = avalAnterior[campo];
        const isNA = avalAnterior.id && (valorSalvo === null || valorSalvo === undefined);

        return `
        <div class="p-3 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <label class="text-xs sm:text-sm text-slate-700 flex-1">${texto}</label>
            <div class="flex items-center gap-2 shrink-0">
                <input type="number" id="input-${campo}" step="0.01" min="1" max="10"
                    value="${!isNA && valorSalvo ? valorSalvo : ''}"
                    ${isNA ? 'disabled' : 'required'}
                    oninput="recalcularPreviewSelecao()"
                    placeholder="1.00 - 10.00"
                    class="w-28 border border-slate-300 rounded-lg px-2.5 py-1.5 text-sm font-bold text-right disabled:bg-slate-100 disabled:text-slate-400">
                <label class="flex items-center gap-1 text-xs font-semibold text-slate-600 cursor-pointer select-none bg-slate-100 px-2.5 py-1.5 rounded-lg">
                    <input type="checkbox" id="na-${campo}" ${isNA ? 'checked' : ''} onchange="alternarNA('${campo}')"> N/A
                </label>
            </div>
        </div>`;
    }).join('');

    recalcularPreviewSelecao();
    document.getElementById('modal-ficha-selecao').classList.remove('hidden');
}

function alternarNA(campo) {
    const chk = document.getElementById(`na-${campo}`);
    const inp = document.getElementById(`input-${campo}`);
    if (chk.checked) {
        inp.value = '';
        inp.disabled = true;
        inp.required = false;
    } else {
        inp.disabled = false;
        inp.required = true;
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
            const val = parseFloat(inp.value);
            if (!isNaN(val)) {
                soma += val;
                qtd++;
            }
        }
    }
    const media = qtd > 0 ? (soma / qtd).toFixed(2) : '0.00';
    document.getElementById('ficha-sel-media-preview').textContent = media;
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
            payload[campo] = isNA ? null : parseFloat(val);
        }

        const { error } = await supabaseClient
            .from('avaliacoes_selecao')
            .upsert(payload, { onConflict: 'participacao_id,avaliador_id' });

        if (error) throw error;

        mostrarToast('Ficha de avaliação registrada com sucesso!');
        fecharModal('modal-ficha-selecao');
        await carregarDadosDoCiclo();
    } catch (err) {
        mostrarToast(err.message || 'Erro ao salvar avaliação.', 'erro');
    } finally {
        btn.disabled = false;
        btn.textContent = 'Registrar Avaliação';
    }
});

// ==============================================================================
// 4. FASE 2: COMISSÃO JULGADORA (ANEXO AD)
// ==============================================================================
function renderizarListaJulgadora() {
    const grid = document.getElementById('grid-julgadora');
    const filtro = document.getElementById('filtro-julgadora-grupo').value;

    let finalistas = participacoesCache.filter(p => p.classificado_fase_2 && p.elegivel);

    if (filtro !== 'TODOS') {
        finalistas = finalistas.filter(p => {
            const chave = `${p.categoria === 'BLOCO_PADRAO' ? 'BLOCO' : 'PNR'}_${p.grupo_concorrencia}`;
            return chave === filtro;
        });
    }

    if (finalistas.length === 0) {
        grid.innerHTML = `<div class="col-span-full bg-white p-8 rounded-xl text-center text-slate-500 text-sm border">
            ${cicloAtivo?.fase_atual === 'CADASTRO_E_SELECAO'
                ? 'A Fase 2 (Comissão Julgadora) ainda não foi aberta pelo Administrador.'
                : 'Nenhum candidato finalista encontrado para este filtro.'}
        </div>`;
        return;
    }

    grid.innerHTML = finalistas.map(p => {
        const fotos = fotosPorParticipacao[p.participacao_id] || [];
        const capa = fotos.length > 0 ? fotos[0].public_url : null;
        const meuVoto = minhasAvaliacoesJulgadora[p.participacao_id];
        const podeVotar = cicloAtivo.fase_atual === 'JULGAMENTO' || usuarioAtual.perfil === 'admin';

        return `
        <div class="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
            <div class="h-44 bg-slate-200 relative cursor-pointer group" onclick="abrirGaleriaFotos('${p.participacao_id}', false)">
                ${capa
                    ? `<img src="${capa}" class="w-full h-full object-cover group-hover:scale-105 transition duration-300">`
                    : `<div class="w-full h-full flex flex-col items-center justify-center text-slate-400"><i class="fa-solid fa-image text-3xl mb-1"></i><span class="text-xs">Sem fotos anexadas</span></div>`
                }
                <span class="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-md text-[11px] font-bold bg-amber-500 text-blue-950">
                    ${p.categoria === 'BLOCO_PADRAO' ? 'BLOCO' : 'PNR'} • ${p.grupo_concorrencia}
                </span>
                <span class="absolute bottom-2.5 right-2.5 px-2 py-1 rounded bg-black/70 text-white text-xs">
                    <i class="fa-solid fa-images mr-1"></i> ${fotos.length} fotos
                </span>
            </div>

            <div class="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                    <div class="flex items-center justify-between gap-2 mb-1">
                        <h3 class="font-bold text-base text-slate-900">${p.identificacao}</h3>
                        ${meuVoto
                            ? `<span class="px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-100 text-emerald-800">Seu Voto: ${Number(meuVoto.media_ficha).toFixed(2)}</span>`
                            : `<span class="px-2 py-0.5 rounded text-[11px] font-bold bg-amber-100 text-amber-800">Aguardando voto</span>`
                        }
                    </div>
                    ${p.permissionario_nome ? `<p class="text-xs text-slate-600">${p.permissionario_posto || ''} ${p.permissionario_nome}</p>` : ''}
                    <p class="text-xs text-slate-500 mt-1">Nota Fase 1 (Com. Seleção): <strong>${Number(p.media_selecao).toFixed(2)}</strong></p>
                </div>

                <div class="pt-2 border-t flex gap-2">
                    <button onclick="abrirGaleriaFotos('${p.participacao_id}', false)"
                        class="px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                        <i class="fa-solid fa-magnifying-glass-plus"></i> Ver Fotos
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
    document.getElementById('ficha-julg-titulo').textContent = `${p.identificacao} (${p.vila})`;
    const voto = minhasAvaliacoesJulgadora[participacaoId] || {};

    document.getElementById('julg-area-externa').value = voto.area_externa || '';
    document.getElementById('julg-estrutura').value = voto.estrutura || '';
    atualizarPreviewJulgadora();

    document.getElementById('modal-ficha-julgadora').classList.remove('hidden');
}

function atualizarPreviewJulgadora() {
    const a = parseFloat(document.getElementById('julg-area-externa').value);
    const e = parseFloat(document.getElementById('julg-estrutura').value);
    const media = (!isNaN(a) && !isNaN(e)) ? ((a + e) / 2).toFixed(2) : '0.00';
    document.getElementById('ficha-julg-media-preview').textContent = media;
}

document.getElementById('form-ficha-julgadora').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('btn-salvar-ficha-julg');
    btn.disabled = true;

    try {
        const participacaoId = document.getElementById('ficha-julg-participacao-id').value;
        const area_externa = parseFloat(document.getElementById('julg-area-externa').value);
        const estrutura = parseFloat(document.getElementById('julg-estrutura').value);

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
// 5. GALERIA DE FOTOS
// ==============================================================================
function abrirGaleriaFotos(participacaoId, permitirUpload) {
    participacaoFotosAtualId = participacaoId;
    const p = participacoesCache.find(item => item.participacao_id === participacaoId);
    document.getElementById('modal-fotos-titulo').textContent = `Fotos: ${p.identificacao} (${p.vila})`;

    const boxUpload = document.getElementById('box-upload-extra');
    if (permitirUpload && (usuarioAtual.perfil === 'admin' || usuarioAtual.perfil === 'comissao_selecao')) {
        boxUpload.classList.remove('hidden');
    } else {
        boxUpload.classList.add('hidden');
    }

    renderizarGridFotosModal(participacaoId);
    document.getElementById('modal-fotos').classList.remove('hidden');
}

function renderizarGridFotosModal(participacaoId) {
    const fotos = fotosPorParticipacao[participacaoId] || [];
    const grid = document.getElementById('galeria-fotos-grid');

    if (fotos.length === 0) {
        grid.innerHTML = '<p class="col-span-full text-center text-sm text-slate-500 py-8">Nenhuma foto enviada para este imóvel/bloco.</p>';
        return;
    }

    grid.innerHTML = fotos.map(f => `
        <div class="border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
            <a href="${f.public_url}" target="_blank" title="Abrir em tela cheia">
                <img src="${f.public_url}" class="w-full h-48 object-cover hover:opacity-95">
            </a>
        </div>
    `).join('');
}

async function enviarFotosExtras() {
    const input = document.getElementById('input-fotos-extras');
    if (!input.files.length) return;

    const btn = document.getElementById('btn-enviar-fotos-extras');
    btn.disabled = true;
    btn.textContent = 'Enviando...';

    try {
        await uploadArquivosStorage(participacaoFotosAtualId, input.files);
        input.value = '';
        mostrarToast('Fotos adicionadas com sucesso!');
        await carregarDadosDoCiclo();
        renderizarGridFotosModal(participacaoFotosAtualId);
    } catch (err) {
        mostrarToast('Erro ao enviar fotos.', 'erro');
    } finally {
        btn.disabled = false;
        btn.innerHTML = '<i class="fa-solid fa-upload mr-1"></i> Adicionar Fotos';
    }
}

// ==============================================================================
// 6. APURAÇÃO, RANKING E DESEMPATE DO PRESIDENTE
// ==============================================================================
function renderizarRankings() {
    const container = document.getElementById('container-rankings');
    const acoesBox = document.getElementById('acoes-presidente-admin');
    acoesBox.innerHTML = '';

    // Botão de homologação final exclusivo para Presidente da Julgadora ou Admin durante JULGAMENTO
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
        const itens = participacoesCache
            .filter(p => p.categoria === g.cat && p.grupo_concorrencia === g.grupo && p.elegivel)
            .sort((a, b) => {
                // Ordena por Fase 2 (se houver), voto de desempate do Presidente e depois Fase 1
                if (Number(b.media_julgadora) !== Number(a.media_julgadora)) {
                    return Number(b.media_julgadora) - Number(a.media_julgadora);
                }
                if (b.voto_desempate_presidente !== a.voto_desempate_presidente) {
                    return b.voto_desempate_presidente ? 1 : -1;
                }
                return Number(b.media_selecao) - Number(a.media_selecao);
            });

        if (itens.length === 0) return '';

        // Detecta empate na nota da Comissão Julgadora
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

            let badgeColocacao = `<span class="font-bold text-slate-600">${pos}º</span>`;
            if (item.colocacao_final) {
                const premioTxt = g.cat === 'BLOCO_PADRAO'
                    ? '1º LUGAR (BLOCO PADRÃO)'
                    : `${item.colocacao_final}º LUGAR (+${item.colocacao_final === 1 ? 6 : item.colocacao_final === 2 ? 4 : 2} meses)`;
                badgeColocacao = `<span class="px-2.5 py-1 rounded-full text-xs font-extrabold bg-amber-400 text-blue-950"><i class="fa-solid fa-trophy mr-1"></i>${premioTxt}</span>`;
            }

            return `
            <tr class="${item.colocacao_final ? 'bg-amber-50/70' : 'hover:bg-slate-50'}">
                <td class="p-3">${badgeColocacao}</td>
                <td class="p-3 font-bold text-slate-900">${item.identificacao} <span class="text-xs font-normal text-slate-500">(${item.vila})</span></td>
                <td class="p-3 text-xs text-slate-600">${item.permissionario_nome ? `${item.permissionario_posto || ''} ${item.permissionario_nome}` : '—'}</td>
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
                            <th class="p-3">Permissionário</th>
                            <th class="p-3 text-center">Média Seleção (Fase 1)</th>
                            <th class="p-3 text-center">Média Julgadora (Fase 2)</th>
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

    const { error } = await supabaseClient
        .from('participacoes')
        .update({ voto_desempate_presidente: true })
        .eq('id', participacaoId);

    if (error) {
        mostrarToast('Erro ao registrar voto de desempate.', 'erro');
        return;
    }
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
                await supabaseClient
                    .from('participacoes')
                    .update({ colocacao_final: i + 1 })
                    .eq('id', vencedores[i].participacao_id);
            }
        }

        await supabaseClient
            .from('ciclos')
            .update({ fase_atual: 'ENCERRADO' })
            .eq('id', cicloAtivo.id);

        mostrarToast('Resultados homologados e ciclo encerrado com sucesso!');
        await carregarCiclos();
    } catch (err) {
        mostrarToast('Erro ao homologar resultado.', 'erro');
    }
}

// ==============================================================================
// 7. PAINEL DO ADMINISTRADOR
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

    if (error) {
        mostrarToast(error.message || 'Erro ao criar ciclo.', 'erro');
        return;
    }

    mostrarToast(`Ciclo "${descricao}" criado!`);
    await carregarCiclos();
});

function renderizarPainelAdmin() {
    const txtFase = document.getElementById('texto-fase-admin');
    const btnsFase = document.getElementById('botoes-fase-admin');

    if (cicloAtivo.fase_atual === 'CADASTRO_E_SELECAO') {
        txtFase.textContent = 'Fase 1 em andamento: Comissão de Seleção cadastrando e avaliando.';
        btnsFase.innerHTML = `
            <button onclick="encerrarFase1EClassificarTop5()" class="bg-amber-500 hover:bg-amber-600 text-blue-950 font-bold px-4 py-2 rounded-lg text-xs shadow">
                <i class="fa-solid fa-forward-step mr-1"></i> Encerrar Fase 1 e Classificar Finalistas para Julgadora
            </button>`;
    } else if (cicloAtivo.fase_atual === 'JULGAMENTO') {
        txtFase.textContent = 'Fase 2 em andamento: Comissão Julgadora votando nos finalistas.';
        btnsFase.innerHTML = `
            <button onclick="alterarFaseCiclo('CADASTRO_E_SELECAO')" class="bg-slate-600 hover:bg-slate-700 text-white font-semibold px-3 py-2 rounded-lg text-xs">
                Reabrir Fase 1
            </button>`;
    } else {
        txtFase.textContent = 'Ciclo Encerrado e Homologado.';
        btnsFase.innerHTML = '';
    }

    // Tabela de Impedimentos (Notificados nos últimos 6 meses)
    const tbodyImp = document.getElementById('tbody-impedimentos');
    tbodyImp.innerHTML = participacoesCache.map(p => `
        <tr>
            <td class="p-3 text-xs font-semibold">${p.categoria === 'BLOCO_PADRAO' ? 'Bloco' : 'PNR'} • ${p.vila}</td>
            <td class="p-3 font-bold">${p.identificacao}</td>
            <td class="p-3 text-xs text-slate-600">${p.permissionario_nome || '—'}</td>
            <td class="p-3 text-xs">${p.bloqueado_vencedor_anterior ? '<span class="text-red-600 font-bold">Sim (Bloqueado)</span>' : 'Não'}</td>
            <td class="p-3 text-center">
                <input type="checkbox" ${p.notificado_ultimos_6m ? 'checked' : ''}
                    onchange="alternarNotificacao6m('${p.participacao_id}', this.checked)"
                    class="w-4 h-4 accent-red-600 cursor-pointer">
            </td>
        </tr>
    `).join('');
}

async function alternarNotificacao6m(participacaoId, marcado) {
    const { error } = await supabaseClient
        .from('participacoes')
        .update({
            notificado_ultimos_6m: marcado,
            motivo_bloqueio: marcado ? 'Unidade notificada pela OMR nos últimos 6 meses.' : null
        })
        .eq('id', participacaoId);

    if (error) {
        mostrarToast('Erro ao atualizar status de notificação.', 'erro');
        return;
    }
    mostrarToast(marcado ? 'Unidade impedida por notificação.' : 'Impedimento removido.');
    await carregarDadosDoCiclo();
}

async function encerrarFase1EClassificarTop5() {
    if (!confirm('Deseja encerrar a Fase 1? O sistema selecionará automaticamente os 5 melhores PNR elegíveis de cada grupo de vila e todos os Blocos elegíveis da Albatroz para a Comissão Julgadora.')) return;

    try {
        // Reseta classificações anteriores
        await supabaseClient
            .from('participacoes')
            .update({ classificado_fase_2: false })
            .eq('ciclo_id', cicloAtivo.id);

        const gruposPNR = ['ESPADARTE', 'ALBATROZ', 'VELEIRO / UMI', 'CIABA'];
        let idsClassificados = [];

        // Top 5 PNR por grupo (Norma 19.1 b)
        for (const g of gruposPNR) {
            const top5 = participacoesCache
                .filter(p => p.categoria === 'PNR_PADRAO' && p.grupo_concorrencia === g && p.elegivel)
                .sort((a, b) => Number(b.media_selecao) - Number(a.media_selecao))
                .slice(0, 5);
            idsClassificados.push(...top5.map(i => i.participacao_id));
        }

        // Todos os Blocos elegíveis da Albatroz (Regra definida na entrevista)
        const blocosElegiveis = participacoesCache
            .filter(p => p.categoria === 'BLOCO_PADRAO' && p.elegivel);
        idsClassificados.push(...blocosElegiveis.map(i => i.participacao_id));

        if (idsClassificados.length > 0) {
            await supabaseClient
                .from('participacoes')
                .update({ classificado_fase_2: true })
                .in('id', idsClassificados);
        }

        await alterarFaseCiclo('JULGAMENTO');
        mostrarToast(`Fase 2 iniciada com ${idsClassificados.length} finalistas classificados!`);
    } catch (err) {
        mostrarToast('Erro ao processar classificação para Fase 2.', 'erro');
    }
}

async function alterarFaseCiclo(novaFase) {
    await supabaseClient
        .from('ciclos')
        .update({ fase_atual: novaFase })
        .eq('id', cicloAtivo.id);

    await carregarCiclos();
}

// Gestão de Usuários
document.getElementById('form-novo-perfil').addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
        id: document.getElementById('perf-uuid').value.trim(),
        nip: document.getElementById('perf-nip').value.trim(),
        email: document.getElementById('perf-email').value.trim(),
        posto_graduacao: document.getElementById('perf-posto').value.trim(),
        nome_guerra: document.getElementById('perf-guerra').value.trim().toUpperCase(),
        nome_completo: document.getElementById('perf-completo').value.trim(),
        perfil: document.getElementById('perf-papel').value,
        omr: document.getElementById('perf-omr').value,
        ativo: true
    };

    const { error } = await supabaseClient.from('perfis').upsert(payload);
    if (error) {
        mostrarToast(error.message || 'Erro ao salvar perfil.', 'erro');
        return;
    }

    mostrarToast('Membro da comissão salvo com sucesso!');
    document.getElementById('form-novo-perfil').reset();
    await carregarUsuariosAdmin();
});

async function carregarUsuariosAdmin() {
    const { data } = await supabaseClient.from('perfis').select('*').order('nome_guerra');
    const tbody = document.getElementById('tbody-usuarios');
    tbody.innerHTML = (data || []).map(u => `
        <tr>
            <td class="p-2.5 font-mono text-xs">${u.nip}</td>
            <td class="p-2.5 font-semibold">${u.posto_graduacao} ${u.nome_guerra}</td>
            <td class="p-2.5 text-xs">${u.perfil}</td>
            <td class="p-2.5 text-xs font-bold">${u.omr}</td>
            <td class="p-2.5 text-center">
                <span class="px-2 py-0.5 rounded-full text-[11px] font-bold ${u.ativo ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}">
                    ${u.ativo ? 'Ativo' : 'Inativo'}
                </span>
            </td>
        </tr>
    `).join('');
}