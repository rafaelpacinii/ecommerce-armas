package br.unitins.tp2.service;

import java.time.Instant;
import java.time.LocalDate;
import java.util.Locale;
import java.util.Set;
import br.unitins.tp2.dto.AuthDTOs.*;
import br.unitins.tp2.dto.EnumItemDTO;
import br.unitins.tp2.exception.AutenticacaoException;
import br.unitins.tp2.exception.ConflitoNegocioException;
import br.unitins.tp2.exception.ValidationException;
import br.unitins.tp2.model.*;
import br.unitins.tp2.repository.AdministradorRepository;
import br.unitins.tp2.repository.ClienteRepository;
import br.unitins.tp2.repository.DesafioEmailRepository;
import br.unitins.tp2.repository.PessoaRepository;
import br.unitins.tp2.repository.UsuarioRepository;
import br.unitins.tp2.validation.ValidadorDocumentoLegal;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.persistence.LockModeType;
import jakarta.transaction.Transactional;
import org.eclipse.microprofile.jwt.JsonWebToken;

@ApplicationScoped
public class AuthService {

    public record ResultadoSessao(
            SessaoResponseDTO resposta,
            String refreshToken,
            long refreshExpiresIn) {}

    @Inject ConviteAdministradorService convites;
    @Inject UsuarioRepository usuarioRepository;
    @Inject DesafioEmailRepository desafiosEmail;
    @Inject PessoaRepository pessoaRepository;
    @Inject ClienteRepository clienteRepository;
    @Inject AdministradorRepository administradorRepository;
    @Inject KeycloakIdentityService keycloakService;
    @Inject ValidadorDocumentoLegal validador;
    @Inject JsonWebToken jwt;

    @Transactional
    public ResultadoSessao login(LoginDTO dto) {
        String emailNorm = normalizarEmail(dto.email());
        KeycloakIdentityService.TokenSet tokens = keycloakService.autenticar(emailNorm, dto.senha());

        Usuario usuario = buscarUsuarioPorSubject(tokens.subject());
        validarContaAtiva(usuario);
        if (!Boolean.TRUE.equals(usuario.getEmailVerificado())
                && "00000000-0000-4000-8000-000000000003".equals(tokens.subject())
                && tokens.email() != null && !usuario.getEmailLogin().equalsIgnoreCase(tokens.email())) {
            usuario.setEmailLogin(normalizarEmail(tokens.email()));
            usuario.setEmailVerificado(false);
        }
        usuario.setUltimoLoginEm(Instant.now());

        return montarResultadoSessao(usuario, tokens);
    }

    @Transactional
    public ResultadoSessao cadastrarCliente(CadastroClienteDTO dto) {
        String emailNorm = normalizarEmail(dto.email());
        String cpfNorm = validador.normalizarEValidarCpf(dto.cpf());

        if (convites.pendente(emailNorm) || usuarioRepository.findByEmailNormalizado(emailNorm).isPresent()) {
            throw new ConflitoNegocioException("Já existe uma conta cadastrada com este e-mail.");
        }
        if (pessoaRepository.findByCpf(cpfNorm).isPresent()) {
            throw new ConflitoNegocioException("Já existe um cadastro vinculado a este CPF.");
        }

        CategoriaAdquirente cat = CategoriaAdquirente.valueOf(dto.categoriaAdquirenteId());
        Cliente cliente = new Cliente();
        cliente.setNomeCompleto(dto.nomeCompleto().strip());
        cliente.setCpf(cpfNorm);
        cliente.setDataNascimento(dto.dataNascimento());
        cliente.setCategoriaAdquirente(cat);
        cliente.setOcupacaoLicita(dto.ocupacaoLicita());
        cliente.setMaioridadeConfirmadaEm(Instant.now());
        cliente.setAtivo(true);

        if (!cliente.possuiIdadeMinimaLegal(LocalDate.now())) {
            throw new ValidationException("dataNascimento",
                    "Idade mínima legal não atingida (25 anos para civis/CACs ou 18 anos para agentes de segurança/militares).");
        }

        boolean temDdd = dto.ddd() != null && !dto.ddd().isBlank();
        boolean temTelefone = dto.telefone() != null && !dto.telefone().isBlank();
        if (temDdd != temTelefone) {
            throw new ValidationException("telefone", "Informe o DDD e o número juntos.");
        }
        if (temTelefone) {
            TelefonePessoa tel = new TelefonePessoa();
            tel.setPessoa(cliente);
            tel.setDdd(dto.ddd().replaceAll("\\D", ""));
            tel.setNumero(dto.telefone().replaceAll("\\D", ""));
            tel.setTipoTelefone(TipoTelefone.CELULAR);
            tel.setPrincipal(true);
            cliente.getTelefones().add(tel);
        }

        // Provision user credentials exclusively in Keycloak (zero passwords stored in PostgreSQL)
        String keycloakSub = keycloakService.criarUsuarioCliente(
                cliente.getNomeCompleto(), emailNorm, dto.senha());

        try {
            clienteRepository.persist(cliente);

            Usuario usuario = new Usuario();
            usuario.setPessoa(cliente);
            usuario.setEmailLogin(emailNorm);
            usuario.setIdentidadeSubject(keycloakSub);
            usuario.setEmailVerificado(false);
            usuario.setTrocaSenhaObrigatoria(false);
            usuario.setStatusConta(StatusContaUsuario.ATIVA);
            usuario.setUltimoLoginEm(Instant.now());
            usuario.setPerfis(Set.of(PerfilUsuario.CLIENTE));
            usuarioRepository.persist(usuario);
            cliente.setUsuario(usuario);
            usuarioRepository.flush();
            return montarResultadoSessao(usuario, keycloakService.autenticar(emailNorm, dto.senha()));
        } catch (RuntimeException e) {
            keycloakService.removerUsuario(keycloakSub);
            throw e;
        }
    }

    @Transactional
    public ResultadoSessao renovarSessao(String refreshToken) {
        KeycloakIdentityService.TokenSet tokens = keycloakService.renovar(refreshToken);
        Usuario usuario = buscarUsuarioPorSubject(tokens.subject());
        validarContaAtiva(usuario);
        return montarResultadoSessao(usuario, tokens);
    }

    public void logout(String refreshToken) {
        keycloakService.encerrarSessao(refreshToken);
    }

    @Transactional
    public Usuario obterUsuarioAutenticado() {
        if (jwt == null || jwt.getSubject() == null || jwt.getSubject().isBlank()) {
            throw new AutenticacaoException(401, "Não autenticado", "Token OIDC ausente ou inválido.");
        }
        Usuario u = buscarUsuarioPorSubject(jwt.getSubject().strip());
        validarContaAtiva(u);
        return u;
    }

    public Cliente obterClienteAutenticado() {
        Usuario u = obterUsuarioAutenticado();
        return clienteRepository.findByIdOptional(u.getPessoa().getId())
                .orElseThrow(() -> new AutenticacaoException(403, "Perfil de cliente exigido",
                        "Esta operação é exclusiva para contas de clientes cadastrados."));
    }

    public Administrador obterAdministradorAutenticado() {
        Usuario u = obterUsuarioAutenticado();
        return administradorRepository.findByIdOptional(u.getPessoa().getId())
                .orElseThrow(() -> new AutenticacaoException(403, "Perfil administrativo exigido",
                        "Esta operação exige um administrador ou armeiro credenciado."));
    }

    @Transactional
    public Administrador exigir(PermissaoAdministrativa permissao) {
        Administrador admin = obterAdministradorAutenticado();
        if (!admin.getPermissoes().contains(permissao))
            throw new AutenticacaoException(403, "Acesso negado", "Módulo não autorizado para sua conta.");
        return admin;
    }

    @Transactional
    public UsuarioLogadoResponseDTO dadosUsuarioAtual() {
        return mapearUsuarioLogado(obterUsuarioAutenticado());
    }

    @Transactional
    public void alterarSenha(AlterarSenhaDTO dto) {
        if (dto.senhaAtual().equals(dto.novaSenha())) {
            throw new ValidationException("novaSenha", "A nova senha deve ser diferente da senha atual.");
        }
        Usuario u = bloquearUsuario(obterUsuarioAutenticado().getId());
        validarContaAtiva(u);
        if (u.getIdentidadeSubject() == null || u.getIdentidadeSubject().isBlank()) {
            throw new AutenticacaoException(401, "Conta não vinculada", "Conta sem identificador OIDC.");
        }
        keycloakService.alterarSenhaUsuario(
                u.getIdentidadeSubject(), u.getEmailLogin(), dto.senhaAtual(), dto.novaSenha());
        u.setTrocaSenhaObrigatoria(false);
        desafiosEmail.update("usadoEm = ?1 where usuarioId = ?2 and usadoEm is null", Instant.now(), u.getId());
    }

    @Transactional
    public UsuarioLogadoResponseDTO atualizarNomeAdministrador(AtualizarNomeDTO dto) {
        Administrador administrador = obterAdministradorAutenticado();
        Usuario usuario = obterUsuarioAutenticado();
        String nome = dto.nomeCompleto().strip();
        if (nome.length() < 3 || nome.codePoints().anyMatch(Character::isISOControl)) {
            throw new ValidationException("nomeCompleto", "Informe um nome válido com pelo menos 3 caracteres.");
        }
        administrador.setNomeCompleto(nome);
        return mapearUsuarioLogado(usuario);
    }

    Usuario bloquearUsuario(Long id) {
        Usuario usuario = usuarioRepository.findById(id);
        if (usuario != null) usuarioRepository.getEntityManager().refresh(usuario, LockModeType.PESSIMISTIC_WRITE);
        return usuario;
    }

    ResultadoSessao entrarPorEmail(Usuario usuario, String email) {
        KeycloakIdentityService.TokenSet tokens = keycloakService.autenticarPorEmail(usuario.getIdentidadeSubject(), email);
        usuario.setUltimoLoginEm(Instant.now());
        return montarResultadoSessao(usuario, tokens);
    }

    private Usuario buscarUsuarioPorSubject(String sub) {
        return usuarioRepository.findBySubject(sub).orElseThrow(() ->
                new AutenticacaoException(403, "Cadastro local ausente", "Identidade sem vínculo ativo."));
    }

    void validarContaAtiva(Usuario u) {
        if (u.getStatusConta() != StatusContaUsuario.ATIVA
                || !Boolean.TRUE.equals(u.getPessoa().getAtivo())) {
            throw new AutenticacaoException(403, "Conta bloqueada ou inativa",
                    "Esta conta encontra-se bloqueada ou desativada.");
        }
    }

    private ResultadoSessao montarResultadoSessao(Usuario u, KeycloakIdentityService.TokenSet tokens) {
        SessaoResponseDTO dto = new SessaoResponseDTO(
                tokens.accessToken(),
                "Bearer",
                tokens.expiresIn(),
                Boolean.TRUE.equals(u.getTrocaSenhaObrigatoria()),
                mapearUsuarioLogado(u));
        return new ResultadoSessao(dto, tokens.refreshToken(), tokens.refreshExpiresIn());
    }

    private UsuarioLogadoResponseDTO mapearUsuarioLogado(Usuario u) {
        Pessoa p = u.getPessoa();
        Cliente cli = clienteRepository.findById(p.getId());
        Administrador adm = administradorRepository.findById(p.getId());
        EnumItemDTO catDto = cli == null ? null : new EnumItemDTO(
                cli.getCategoriaAdquirente().getId(),
                cli.getCategoriaAdquirente().name(),
                cli.getCategoriaAdquirente().getLabel());
        return new UsuarioLogadoResponseDTO(
                u.getId(), p.getId(), p.getNomeCompleto(), u.getEmailLogin(), p.getCpf(),
                Boolean.TRUE.equals(u.getTrocaSenhaObrigatoria()),
                u.getPerfis().stream().map(PerfilUsuario::name).sorted().toList(),
                catDto,
                adm != null ? adm.getMatriculaInterna() : null,
                Boolean.TRUE.equals(u.getEmailVerificado()),
                adm == null ? Set.of() : Set.copyOf(adm.getPermissoes()),
                adm != null && adm.isAdministradorGeral());
    }

    static String normalizarEmail(String email) {
        if (email == null || email.isBlank()) {
            throw new ValidationException("email", "O e-mail é obrigatório.");
        }
        return email.strip().toLowerCase(Locale.ROOT);
    }
}
