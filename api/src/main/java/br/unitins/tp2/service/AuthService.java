package br.unitins.tp2.service;

import java.time.Instant;
import java.time.LocalDate;
import java.util.Locale;
import java.util.Optional;
import java.util.Set;
import br.unitins.tp2.dto.AuthDTOs.*;
import br.unitins.tp2.dto.EnumItemDTO;
import br.unitins.tp2.exception.AutenticacaoException;
import br.unitins.tp2.exception.ConflitoNegocioException;
import br.unitins.tp2.exception.ValidationException;
import br.unitins.tp2.model.*;
import br.unitins.tp2.repository.AdministradorRepository;
import br.unitins.tp2.repository.ClienteRepository;
import br.unitins.tp2.repository.PessoaRepository;
import br.unitins.tp2.repository.UsuarioRepository;
import br.unitins.tp2.validation.ValidadorDocumentoLegal;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import org.eclipse.microprofile.jwt.JsonWebToken;

@ApplicationScoped
public class AuthService {

    public record ResultadoSessao(
            SessaoResponseDTO resposta,
            String refreshToken,
            long refreshExpiresIn) {}

    @Inject UsuarioRepository usuarioRepository;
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

        Usuario usuario = vincularOuBuscarUsuarioLocal(tokens.subject(), emailNorm);
        validarContaAtiva(usuario);
        usuario.setUltimoLoginEm(Instant.now());

        return montarResultadoSessao(usuario, tokens);
    }

    @Transactional
    public ResultadoSessao cadastrarCliente(CadastroClienteDTO dto) {
        String emailNorm = normalizarEmail(dto.email());
        String cpfNorm = validador.normalizarEValidarCpf(dto.cpf());

        if (usuarioRepository.findByEmailNormalizado(emailNorm).isPresent()) {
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

        if (dto.ddd() != null && !dto.ddd().isBlank() && dto.telefone() != null && !dto.telefone().isBlank()) {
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
            usuario.setEmailVerificado(true);
            usuario.setTrocaSenhaObrigatoria(false);
            usuario.setStatusConta(StatusContaUsuario.ATIVA);
            usuario.setUltimoLoginEm(Instant.now());
            usuario.setPerfis(Set.of(PerfilUsuario.CLIENTE));
            usuarioRepository.persist(usuario);
            cliente.setUsuario(usuario);
            usuarioRepository.flush();
        } catch (RuntimeException e) {
            keycloakService.removerUsuario(keycloakSub);
            throw e;
        }

        KeycloakIdentityService.TokenSet tokens = keycloakService.autenticar(emailNorm, dto.senha());
        return montarResultadoSessao(cliente.getUsuario(), tokens);
    }

    @Transactional
    public ResultadoSessao renovarSessao(String refreshToken) {
        KeycloakIdentityService.TokenSet tokens = keycloakService.renovar(refreshToken);
        Usuario usuario = vincularOuBuscarUsuarioLocal(tokens.subject(), tokens.email());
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
        String sub = jwt.getSubject().strip();
        Optional<Usuario> porSub = usuarioRepository.findBySubject(sub);
        Usuario u;
        if (porSub.isPresent()) {
            u = porSub.get();
        } else {
            String emailClaim = jwt.getClaim("email");
            u = vincularOuBuscarUsuarioLocal(sub, emailClaim);
        }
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

    public UsuarioLogadoResponseDTO dadosUsuarioAtual() {
        return mapearUsuarioLogado(obterUsuarioAutenticado());
    }

    @Transactional
    public void alterarSenha(AlterarSenhaDTO dto) {
        if (dto.senhaAtual().equals(dto.novaSenha())) {
            throw new ValidationException("novaSenha", "A nova senha deve ser diferente da senha atual.");
        }
        Usuario u = obterUsuarioAutenticado();
        if (u.getIdentidadeSubject() == null || u.getIdentidadeSubject().isBlank()) {
            throw new AutenticacaoException(401, "Conta não vinculada", "Conta sem identificador OIDC.");
        }
        keycloakService.alterarSenhaUsuario(
                u.getIdentidadeSubject(), u.getEmailLogin(), dto.senhaAtual(), dto.novaSenha());
        u.setTrocaSenhaObrigatoria(false);
    }

    private Usuario vincularOuBuscarUsuarioLocal(String sub, String email) {
        if (sub != null && !sub.isBlank()) {
            Optional<Usuario> porSub = usuarioRepository.findBySubject(sub);
            if (porSub.isPresent()) {
                return porSub.get();
            }
        }
        if (email != null && !email.isBlank()) {
            Optional<Usuario> porEmail = usuarioRepository.findByEmailNormalizado(email);
            if (porEmail.isPresent()) {
                Usuario u = porEmail.get();
                if (sub != null && !sub.isBlank()) {
                    u.setIdentidadeSubject(sub.strip());
                }
                return u;
            }
        }
        throw new AutenticacaoException(403, "Cadastro local ausente",
                "Usuário autenticado no Keycloak, porém sem vínculo ativo no e-commerce.");
    }

    private void validarContaAtiva(Usuario u) {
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
                adm != null ? adm.getMatriculaInterna() : null);
    }

    private String normalizarEmail(String email) {
        if (email == null || email.isBlank()) {
            throw new ValidationException("email", "O e-mail é obrigatório.");
        }
        return email.strip().toLowerCase(Locale.ROOT);
    }
}
