// ==============================================================================
// SERVIÇO DE AUTENTICAÇÃO E CONTROLE DE ACESSO (NIP -> SUPABASE AUTH)
// ==============================================================================

function aplicarMascaraNIP(input) {
    let v = input.value.replace(/\D/g, '').slice(0, 8);
    if (v.length > 6) {
        v = `${v.slice(0, 2)}.${v.slice(2, 6)}.${v.slice(6)}`;
    } else if (v.length > 2) {
        v = `${v.slice(0, 2)}.${v.slice(2)}`;
    }
    input.value = v;
}

function validarFormatoNIP(nip) {
    return /^\d{2}\.\d{4}\.\d{2}$/.test(nip);
}

const AuthService = {
    async loginPorNIP(nip, senha) {
        if (!validarFormatoNIP(nip)) {
            throw new Error('Formato de NIP inválido. Utilize 99.9999.99.');
        }

        // Busca o e-mail vinculado ao NIP na tabela perfis
        const { data: perfilData, error: perfilErr } = await supabaseClient
            .from('perfis')
            .select('email, ativo')
            .eq('nip', nip)
            .maybeSingle();

        if (perfilErr || !perfilData) {
            throw new Error('NIP não encontrado no cadastro do sistema.');
        }

        if (!perfilData.ativo) {
            throw new Error('Seu acesso está desativado. Contate o Administrador.');
        }

        const { data, error } = await supabaseClient.auth.signInWithPassword({
            email: perfilData.email,
            password: senha
        });

        if (error) {
            throw new Error('NIP ou senha incorretos.');
        }

        return data.user;
    },

    async obterUsuarioLogado(redirecionarSeDeslogado = true) {
        const { data: { session } } = await supabaseClient.auth.getSession();

        if (!session) {
            if (redirecionarSeDeslogado) window.location.href = 'index.html';
            return null;
        }

        const { data: perfil, error } = await supabaseClient
            .from('perfis')
            .select('*')
            .eq('id', session.user.id)
            .maybeSingle();

        if (error || !perfil || !perfil.ativo) {
            await supabaseClient.auth.signOut();
            if (redirecionarSeDeslogado) window.location.href = 'index.html';
            return null;
        }

        return perfil;
    },

    async recuperarSenhaPorNIP(nip) {
        if (!validarFormatoNIP(nip)) {
            throw new Error('Informe um NIP válido no formato 99.9999.99.');
        }

        const { data: perfilData, error: perfilErr } = await supabaseClient
            .from('perfis')
            .select('email, ativo')
            .eq('nip', nip)
            .maybeSingle();

        if (perfilErr || !perfilData) {
            throw new Error('NIP não localizado no sistema.');
        }

        if (!perfilData.ativo) {
            throw new Error('Usuário inativo. Contate o Administrador.');
        }

        const redirectUrl = window.location.href.replace(/\/[^/]*$/, '/index.html');
        const { error } = await supabaseClient.auth.resetPasswordForEmail(perfilData.email, {
            redirectTo: redirectUrl
        });

        if (error) {
            throw new Error('Erro ao disparar e-mail de recuperação: ' + error.message);
        }

        // Mascara o e-mail para exibição segura na tela
        const [userPart, domain] = perfilData.email.split('@');
        const masked = `${userPart.slice(0, 2)}***@${domain}`;
        return masked;
    },

    async logout() {
        await supabaseClient.auth.signOut();
        window.location.href = 'index.html';
    }
};