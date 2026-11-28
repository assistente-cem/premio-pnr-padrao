// ==============================================================================
// MÓDULO DE AUTENTICAÇÃO E GESTÃO DE SESSÃO (NIP + SUPABASE AUTH)
// ==============================================================================

const AuthService = {
    // 1. Login utilizando NIP + Senha
    async loginComNIP(nip, senha) {
        if (!validarFormatoNIP(nip)) {
            throw new Error('Informe um NIP válido no formato 99.9999.99.');
        }

        // Busca o e-mail correspondente ao NIP via RPC seguro no Supabase
        const { data: email, error: rpcError } = await supabaseClient
            .rpc('get_email_by_nip', { p_nip: nip });

        if (rpcError) {
            console.error('Erro RPC:', rpcError);
            throw new Error('Erro ao consultar NIP no servidor.');
        }

        if (!email) {
            throw new Error('NIP não encontrado ou usuário inativo no sistema.');
        }

        // Autentica no Supabase Auth usando o e-mail recuperado
        const { data: authData, error: authError } = await supabaseClient.auth.signInWithPassword({
            email: email,
            password: senha
        });

        if (authError) {
            throw new Error('NIP ou senha incorretos.');
        }

        return authData;
    },

    // 2. Envio de e-mail de recuperação de senha a partir do NIP
    async recuperarSenhaPorNIP(nip) {
        if (!validarFormatoNIP(nip)) {
            throw new Error('Informe um NIP válido no formato 99.9999.99.');
        }

        const { data: email, error: rpcError } = await supabaseClient
            .rpc('get_email_by_nip', { p_nip: nip });

        if (rpcError || !email) {
            throw new Error('NIP não encontrado ou usuário inativo.');
        }

        // Constrói a URL absoluta para reset-senha.html compatível com GitHub Pages
        const redirectUrl = new URL('reset-senha.html', window.location.href).href;

        const { error: resetError } = await supabaseClient.auth.resetPasswordForEmail(email, {
            redirectTo: redirectUrl
        });

        if (resetError) {
            throw new Error('Não foi possível enviar o e-mail de recuperação. Tente novamente.');
        }

        // Mascara o e-mail para exibição segura ao usuário (ex: jo***@marinha.mil.br)
        const [usuario, dominio] = email.split('@');
        const emailMascarado = `${usuario.slice(0, 2)}***@${dominio}`;
        return emailMascarado;
    },

    // 3. Atualiza a senha após clicar no link recebido por e-mail
    async atualizarNovaSenha(novaSenha) {
        if (!novaSenha || novaSenha.length < 6) {
            throw new Error('A nova senha deve ter no mínimo 6 caracteres.');
        }

        const { error } = await supabaseClient.auth.updateUser({
            password: novaSenha
        });

        if (error) {
            throw new Error('Link expirado ou inválido. Solicite uma nova recuperação de senha.');
        }
    },

    // 4. Verifica sessão ativa e carrega os dados da tabela 'perfis'
    async obterUsuarioLogado(redirecionarSeDeslogado = true) {
        const { data: { session } } = await supabaseClient.auth.getSession();

        if (!session) {
            if (redirecionarSeDeslogado) {
                window.location.href = 'index.html';
            }
            return null;
        }

        const { data: perfil, error } = await supabaseClient
            .from('perfis')
            .select('*')
            .eq('id', session.user.id)
            .single();

        if (error || !perfil || !perfil.ativo) {
            await this.logout();
            return null;
        }

        return perfil;
    },

    // 5. Encerra sessão
    async logout() {
        await supabaseClient.auth.signOut();
        window.location.href = 'index.html';
    }
};