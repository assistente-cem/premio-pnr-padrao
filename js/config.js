// ==============================================================================
// CONFIGURAÇÃO DE CONEXÃO COM O SUPABASE
// ==============================================================================

const SUPABASE_URL = 'https://nccouvrxzwxdmrwqovbc.supabase.co/rest/v1/';
const SUPABASE_ANON_KEY = 'sb_publishable_bWZglzSYDUy3ZLPqpc1QFg_m3PM4dOK';

// Inicializa o cliente global do Supabase (carregado via CDN no HTML)
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Utilitário global de máscara para NIP (99.9999.99)
function aplicarMascaraNIP(input) {
    let valor = input.value.replace(/\D/g, '').slice(0, 8);
    if (valor.length > 6) {
        valor = valor.replace(/^(\d{2})(\d{4})(\d{1,2})/, '$1.$2.$3');
    } else if (valor.length > 2) {
        valor = valor.replace(/^(\d{2})(\d{1,4})/, '$1.$2');
    }
    input.value = valor;
}

// Validador de formato NIP
function validarFormatoNIP(nip) {
    return /^\d{2}\.\d{4}\.\d{2}$/.test(nip);
}