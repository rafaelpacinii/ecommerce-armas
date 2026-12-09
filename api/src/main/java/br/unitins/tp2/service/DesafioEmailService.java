package br.unitins.tp2.service;

import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Locale;
import java.util.Objects;
import java.util.Optional;
import java.util.UUID;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import br.unitins.tp2.dto.AuthDTOs.ConfirmarEnderecoDTO;
import br.unitins.tp2.exception.AutenticacaoException;
import br.unitins.tp2.exception.ConflitoNegocioException;
import br.unitins.tp2.model.Administrador;
import br.unitins.tp2.model.DesafioEmail;
import br.unitins.tp2.model.DesafioEmail.Finalidade;
import br.unitins.tp2.model.StatusContaUsuario;
import br.unitins.tp2.model.Usuario;
import br.unitins.tp2.repository.DesafioEmailRepository;
import br.unitins.tp2.repository.UsuarioRepository;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.enterprise.event.Event;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import org.eclipse.microprofile.config.inject.ConfigProperty;

@ApplicationScoped
public class DesafioEmailService {
    private static final SecureRandom RANDOM = new SecureRandom();

    @Inject DesafioEmailRepository desafios;
    @Inject UsuarioRepository usuarios;
    @Inject AuthService auth;
    @Inject KeycloakIdentityService identidade;
    @Inject EmailTransacional email;
    @Inject AssercaoAcessoEmail assercao;
    @Inject ConviteAdministradorService convites;
    @Inject Event<EmailTransacional.Mensagem> mensagens;
    @ConfigProperty(name = "auth.email.secret") Optional<String> segredo;

    public record Disponibilidade(boolean email, boolean acesso) {}

    public Disponibilidade disponibilidade() {
        return new Disponibilidade(email.habilitado(), email.habilitado() && assercao.habilitado());
    }

    @Transactional
    public void solicitar(String endereco, Finalidade finalidade) {
        exigirDisponivel(finalidade);
        String emailNormalizado = AuthService.normalizarEmail(endereco);
        Usuario usuario = bloquearPorEmail(emailNormalizado);
        if (!podeUsarEmail(usuario, finalidade)) return;
        emitir(usuario, emailNormalizado, finalidade, false);
    }

    @Transactional
    public void solicitarConfirmacao(ConfirmarEnderecoDTO dto) {
        exigirDisponivel(Finalidade.EMAIL);
        Usuario usuario = auth.bloquearUsuario(auth.obterUsuarioAutenticado().getId());
        auth.validarContaAtiva(usuario);
        String emailNovo = AuthService.normalizarEmail(dto.email());
        validarDestino(usuario, emailNovo);
        identidade.validarSenhaAtual(usuario.getIdentidadeSubject(), usuario.getEmailLogin(), dto.senhaAtual());
        emitir(usuario, emailNovo, Finalidade.EMAIL, true);
    }

    @Transactional
    public boolean confirmarEmail(String token) {
        exigirDisponivel(Finalidade.EMAIL);
        Usuario usuario = bloquearPorToken(token, Finalidade.EMAIL);
        if (usuario == null || usuario.getStatusConta() != StatusContaUsuario.ATIVA
                || !Boolean.TRUE.equals(usuario.getPessoa().getAtivo())) return false;
        DesafioEmail desafio = validarLink(token, usuario, Finalidade.EMAIL);
        if (desafio == null) return false;
        validarDestino(usuario, desafio.destino);
        String emailAtual = usuario.getEmailLogin();
        usuario.setEmailLogin(desafio.destino);
        usuario.setEmailVerificado(true);
        desafios.flush();
        identidade.confirmarEmail(usuario.getIdentidadeSubject(), emailAtual, desafio.destino);
        desafio.usadoEm = Instant.now();
        invalidar(usuario, Finalidade.ACESSO);
        invalidar(usuario, Finalidade.RECUPERACAO);
        return true;
    }

    @Transactional
    public boolean recuperarSenha(String token, String novaSenha) {
        exigirDisponivel(Finalidade.RECUPERACAO);
        Usuario usuario = bloquearPorToken(token, Finalidade.RECUPERACAO);
        if (!podeUsarEmail(usuario, Finalidade.RECUPERACAO)) return false;
        DesafioEmail desafio = validarLink(token, usuario, Finalidade.RECUPERACAO);
        if (desafio == null) return false;
        identidade.recuperarSenha(usuario.getIdentidadeSubject(), desafio.emailAtual, novaSenha);
        usuario.setTrocaSenhaObrigatoria(false);
        desafio.usadoEm = Instant.now();
        invalidar(usuario, Finalidade.ACESSO);
        invalidar(usuario, Finalidade.EMAIL);
        return true;
    }

    @Transactional
    public AuthService.ResultadoSessao entrarComLink(String token) {
        exigirDisponivel(Finalidade.ACESSO);
        Usuario usuario = bloquearPorToken(token, Finalidade.ACESSO);
        if (!podeUsarEmail(usuario, Finalidade.ACESSO)) return null;
        DesafioEmail desafio = validarLink(token, usuario, Finalidade.ACESSO);
        return desafio == null ? null : entrar(usuario, desafio);
    }

    @Transactional
    public AuthService.ResultadoSessao entrarComCodigo(String endereco, String codigo) {
        exigirDisponivel(Finalidade.ACESSO);
        Usuario usuario = bloquearPorEmail(AuthService.normalizarEmail(endereco));
        if (!podeUsarEmail(usuario, Finalidade.ACESSO)) return null;
        DesafioEmail desafio = desafios.localizar(usuario.getId(), Finalidade.ACESSO);
        if (!valido(desafio, usuario) || desafio.tentativas == 0) return null;
        if (!corresponde(desafio.codigoHash, desafio.id, "codigo", codigo)) {
            desafio.tentativas--;
            return null;
        }
        return entrar(usuario, desafio);
    }

    private AuthService.ResultadoSessao entrar(Usuario usuario, DesafioEmail desafio) {
        AuthService.ResultadoSessao sessao = auth.entrarPorEmail(usuario, desafio.destino);
        desafio.usadoEm = Instant.now();
        return sessao;
    }

    private void emitir(Usuario usuario, String destino, Finalidade finalidade, boolean envioImediato) {
        Instant agora = Instant.now();
        DesafioEmail anterior = desafios.localizar(usuario.getId(), finalidade);
        if (anterior != null) {
            if (anterior.criadoEm.plusSeconds(60).isAfter(agora) && anterior.usadoEm == null) {
                if (envioImediato) throw new AutenticacaoException(429, "Aguarde para reenviar",
                        "Aguarde um minuto antes de solicitar outro e-mail.");
                return;
            }
            desafios.delete(anterior);
            desafios.flush();
        }

        UUID id = UUID.randomUUID();
        byte[] aleatorio = new byte[32];
        RANDOM.nextBytes(aleatorio);
        String segredoLink = Base64.getUrlEncoder().withoutPadding().encodeToString(aleatorio);
        String token = id + "." + segredoLink;
        String codigo = finalidade == Finalidade.ACESSO
                ? String.format(Locale.ROOT, "%06d", RANDOM.nextInt(1_000_000)) : null;

        DesafioEmail desafio = new DesafioEmail();
        desafio.id = id;
        desafio.usuarioId = usuario.getId();
        desafio.finalidade = finalidade;
        desafio.emailAtual = usuario.getEmailLogin();
        desafio.destino = destino;
        desafio.tokenHash = hash(id, "link", segredoLink);
        desafio.codigoHash = codigo == null ? null : hash(id, "codigo", codigo);
        desafio.criadoEm = agora;
        desafio.expiraEm = agora.plusSeconds(15 * 60);
        desafio.tentativas = 5;

        EmailTransacional.Mensagem mensagem = montarMensagem(destino, finalidade, token, codigo);
        desafios.persist(desafio);
        if (envioImediato) {
            desafios.flush();
            email.enviar(mensagem.destino(), mensagem.assunto(), mensagem.texto());
        } else {
            mensagens.fire(mensagem);
        }
    }

    private EmailTransacional.Mensagem montarMensagem(String destino, Finalidade finalidade, String token, String codigo) {
        String rodape = "\n\nVálido por 15 minutos e para um único uso. Se você não solicitou esta ação, ignore este e-mail.";
        return switch (finalidade) {
            case ACESSO -> new EmailTransacional.Mensagem(destino, "Seu acesso ao Arsenal Legal",
                    "Código de acesso: " + codigo + "\n\nVocê também pode entrar pelo link:\n"
                            + email.link("/acesso-email", token) + rodape);
            case RECUPERACAO -> new EmailTransacional.Mensagem(destino, "Redefinição de senha do Arsenal Legal",
                    "Abra o link para redefinir a sua senha:\n" + email.link("/recuperar-senha", token) + rodape);
            case EMAIL -> new EmailTransacional.Mensagem(destino, "Confirme seu e-mail no Arsenal Legal",
                    "Abra o link e confirme seu endereço de e-mail:\n" + email.link("/confirmar-email", token) + rodape);
        };
    }

    private void validarDestino(Usuario usuario, String destino) {
        if (!destino.equals(usuario.getEmailLogin()) && !(usuario.getPessoa() instanceof Administrador)) {
            throw new AutenticacaoException(403, "Troca de e-mail restrita", "Confirme o endereço vinculado à sua conta.");
        }
        if (usuarios.findByEmailNormalizado(destino).filter(outro -> !outro.getId().equals(usuario.getId())).isPresent()
                || convites.pendente(destino)) {
            throw new ConflitoNegocioException("Este e-mail já está vinculado a uma conta ou convite.");
        }
    }

    private Usuario bloquearPorEmail(String endereco) {
        Usuario encontrado = usuarios.findByEmailNormalizado(endereco).orElse(null);
        if (encontrado == null) return null;
        Usuario usuario = auth.bloquearUsuario(encontrado.getId());
        return usuario != null && endereco.equals(usuario.getEmailLogin()) ? usuario : null;
    }

    private Usuario bloquearPorToken(String token, Finalidade finalidade) {
        UUID id = idDoToken(token);
        Long usuarioId = id == null ? null : desafios.localizarUsuario(id, finalidade);
        return usuarioId == null ? null : auth.bloquearUsuario(usuarioId);
    }

    private DesafioEmail validarLink(String token, Usuario usuario, Finalidade finalidade) {
        UUID id = idDoToken(token);
        if (id == null) return null;
        DesafioEmail desafio = desafios.localizar(usuario.getId(), finalidade);
        if (!valido(desafio, usuario) || !id.equals(desafio.id)) return null;
        return corresponde(desafio.tokenHash, id, "link", token.substring(37)) ? desafio : null;
    }

    private static UUID idDoToken(String token) {
        try {
            return UUID.fromString(token.substring(0, 36));
        } catch (IllegalArgumentException e) {
            return null;
        }
    }

    private boolean podeUsarEmail(Usuario usuario, Finalidade finalidade) {
        return usuario != null && usuario.getIdentidadeSubject() != null && Boolean.TRUE.equals(usuario.getEmailVerificado())
                && usuario.getStatusConta() == StatusContaUsuario.ATIVA
                && Boolean.TRUE.equals(usuario.getPessoa().getAtivo())
                && (finalidade != Finalidade.ACESSO || !Boolean.TRUE.equals(usuario.getTrocaSenhaObrigatoria()));
    }

    private boolean valido(DesafioEmail desafio, Usuario usuario) {
        return desafio != null && desafio.usadoEm == null && desafio.expiraEm.isAfter(Instant.now())
                && Objects.equals(desafio.emailAtual, usuario.getEmailLogin());
    }

    private void invalidar(Usuario usuario, Finalidade finalidade) {
        DesafioEmail desafio = desafios.localizar(usuario.getId(), finalidade);
        if (desafio != null) desafio.usadoEm = Instant.now();
    }

    private void exigirDisponivel(Finalidade finalidade) {
        email.exigirDisponivel();
        chave();
        if (finalidade == Finalidade.ACESSO && !assercao.habilitado()) throw EmailTransacional.indisponivel();
    }

    private byte[] chave() {
        String valor = segredo.orElse("").strip();
        if (!valor.matches("[0-9a-fA-F]{64}")) throw EmailTransacional.indisponivel();
        return HexFormat.of().parseHex(valor);
    }

    private String hash(UUID id, String tipo, String valor) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(chave(), "HmacSHA256"));
            byte[] dados = (id + "|" + tipo + "|" + valor).getBytes(StandardCharsets.UTF_8);
            return HexFormat.of().formatHex(mac.doFinal(dados));
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException("Could not protect the email challenge.", e);
        }
    }

    private boolean corresponde(String esperado, UUID id, String tipo, String valor) {
        return esperado != null && MessageDigest.isEqual(esperado.getBytes(StandardCharsets.US_ASCII),
                hash(id, tipo, valor).getBytes(StandardCharsets.US_ASCII));
    }
}
