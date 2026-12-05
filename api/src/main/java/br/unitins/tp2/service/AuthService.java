package br.unitins.tp2.service;

import java.time.Instant;
import java.time.LocalDate;
import java.util.Locale;
import java.util.Set;
import br.unitins.tp2.dto.AuthDTOs.*;
import br.unitins.tp2.dto.EnumItemDTO;
import br.unitins.tp2.exception.AutenticacaoException;
import br.unitins.tp2.exception.ConflitoNegocioException;
import br.unitins.tp2.exception.ResourceNotFoundException;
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

    @Inject UsuarioRepository usuarioRepository;
    @Inject PessoaRepository pessoaRepository;
    @Inject ClienteRepository clienteRepository;
    @Inject AdministradorRepository administradorRepository;
    @Inject SenhaService senhaService;
    @Inject JwtTokenService jwtTokenService;
    @Inject ValidadorDocumentoLegal validador;
    @Inject JsonWebToken jwt;

    @Transactional
    public SessaoResponseDTO login(LoginDTO dto) {
        String emailNorm = normalizarEmail(dto.email());
        Usuario usuario = usuarioRepository.findByEmailNormalizado(emailNorm)
                .orElseThrow(() -> new AutenticacaoException(401, "Credenciais inválidas",
                        "E-mail ou senha inválidos."));
        if (usuario.getStatusConta() != StatusContaUsuario.ATIVA
                || !Boolean.TRUE.equals(usuario.getPessoa().getAtivo())) {
            throw new AutenticacaoException(403, "Conta bloqueada ou inativa",
                    "Esta conta encontra-se bloqueada ou desativada.");
        }
        if (!senhaService.verificar(emailNorm, dto.senha(), usuario.getSenhaHash())) {
            throw new AutenticacaoException(401, "Credenciais inválidas", "E-mail ou senha inválidos.");
        }
        usuario.setUltimoLoginEm(Instant.now());
        return montarSessao(usuario);
    }

    @Transactional
    public SessaoResponseDTO cadastrarCliente(CadastroClienteDTO dto) {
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

        clienteRepository.persist(cliente);

        Usuario usuario = new Usuario();
        usuario.setPessoa(cliente);
        usuario.setEmailLogin(emailNorm);
        usuario.setSenhaHash(senhaService.gerarHash(emailNorm, dto.senha()));
        usuario.setEmailVerificado(true);
        usuario.setTrocaSenhaObrigatoria(false);
        usuario.setStatusConta(StatusContaUsuario.ATIVA);
        usuario.setUltimoLoginEm(Instant.now());
        usuario.setPerfis(Set.of(PerfilUsuario.CLIENTE));
        usuarioRepository.persist(usuario);
        cliente.setUsuario(usuario);

        return montarSessao(usuario);
    }

    public Usuario obterUsuarioAutenticado() {
        if (jwt == null || jwt.getSubject() == null || jwt.getSubject().isBlank()) {
            throw new AutenticacaoException(401, "Não autenticado", "Token de acesso ausente ou inválido.");
        }
        try {
            Long id = Long.valueOf(jwt.getSubject());
            Usuario u = usuarioRepository.findByIdOptional(id)
                    .orElseThrow(() -> new AutenticacaoException(401, "Sessão inválida", "Usuário não encontrado."));
            if (u.getStatusConta() != StatusContaUsuario.ATIVA || !Boolean.TRUE.equals(u.getPessoa().getAtivo())) {
                throw new AutenticacaoException(403, "Conta inativa", "A conta autenticada está inativa.");
            }
            return u;
        } catch (NumberFormatException e) {
            throw new AutenticacaoException(401, "Token inválido", "Identificador de sessão malformado.");
        }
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
        Usuario u = obterUsuarioAutenticado();
        if (!senhaService.verificar(u.getEmailLogin(), dto.senhaAtual(), u.getSenhaHash())) {
            throw new ValidationException("senhaAtual", "A senha atual informada está incorreta.");
        }
        if (dto.senhaAtual().equals(dto.novaSenha())) {
            throw new ValidationException("novaSenha", "A nova senha deve ser diferente da senha atual.");
        }
        u.setSenhaHash(senhaService.gerarHash(u.getEmailLogin(), dto.novaSenha()));
        u.setTrocaSenhaObrigatoria(false);
    }

    private SessaoResponseDTO montarSessao(Usuario u) {
        String token = jwtTokenService.gerarAccessToken(u);
        return new SessaoResponseDTO(
                token, "Bearer", jwtTokenService.getTtlSeconds(),
                Boolean.TRUE.equals(u.getTrocaSenhaObrigatoria()),
                mapearUsuarioLogado(u));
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
