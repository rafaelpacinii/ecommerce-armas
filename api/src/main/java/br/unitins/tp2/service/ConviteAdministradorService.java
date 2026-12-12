package br.unitins.tp2.service;

import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.LocalDate;
import java.util.HexFormat;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import br.unitins.tp2.dto.AuthDTOs.AtivarConviteDTO;
import br.unitins.tp2.exception.ConflitoNegocioException;
import br.unitins.tp2.model.*;
import br.unitins.tp2.repository.*;
import br.unitins.tp2.validation.ValidadorDocumentoLegal;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.persistence.EntityManager;
import jakarta.transaction.Transactional;
import org.eclipse.microprofile.config.inject.ConfigProperty;

@ApplicationScoped
public class ConviteAdministradorService {
    private static final SecureRandom RANDOM = new SecureRandom();
    public record ConviteEmitido(String codigo, boolean emailEnviado) {}

    @Inject EntityManager em;
    @Inject EmailTransacional emailTransacional;
    @Inject AuthService auth;
    @Inject UsuarioRepository usuarios;
    @Inject AdministradorRepository administradores;
    @Inject KeycloakIdentityService identity;
    @Inject ValidadorDocumentoLegal validador;
    @ConfigProperty(name="keycloak.client-secret") java.util.Optional<String> segredo;

    private String hash(String email, String codigo) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(segredo.orElseThrow().getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            return HexFormat.of().formatHex(mac.doFinal((email + "|" + codigo).getBytes(StandardCharsets.UTF_8)));
        } catch (GeneralSecurityException ex) {
            throw new IllegalStateException("Falha ao proteger convite.", ex);
        }
    }

    @Transactional
    public ConviteEmitido emitir(String endereco, Set<PermissaoAdministrativa> permissoes) {
        var emissor = auth.exigir(PermissaoAdministrativa.EQUIPE_ACESSOS);
        var selecionadas = permissoes == null ? Set.<PermissaoAdministrativa>of() : permissoes;
        EquipeService.validarDelegacao(emissor, selecionadas);
        String email = endereco.strip().toLowerCase(Locale.ROOT);
        if (usuarios.findByEmailNormalizado(email).isPresent())
            throw new ConflitoNegocioException("Já existe uma conta para este e-mail.");
        String codigo = String.format(Locale.ROOT, "%06d", RANDOM.nextInt(1_000_000));
        boolean enviarEmail = emailTransacional.habilitado();
        em.createNativeQuery("""
            INSERT INTO convite_administrador(email,codigo_hash,expira_em,tentativas,emissor_id,enviado_por_email)
            VALUES (:email,:hash,now()+interval '15 minutes',5,:emissor,:enviado)
            ON CONFLICT(email) DO UPDATE SET codigo_hash=excluded.codigo_hash, expira_em=excluded.expira_em,
                tentativas=5, emissor_id=excluded.emissor_id, enviado_por_email=excluded.enviado_por_email
            """).setParameter("email",email).setParameter("hash",hash(email,codigo))
                .setParameter("emissor",emissor.getId()).setParameter("enviado", enviarEmail).executeUpdate();
        em.createNativeQuery("DELETE FROM convite_permissao WHERE email=:email")
                .setParameter("email", email).executeUpdate();
        for (var permissao : selecionadas) {
            em.createNativeQuery("INSERT INTO convite_permissao(email, permissao) VALUES (:email, :id)")
                    .setParameter("email", email).setParameter("id", permissao.getId()).executeUpdate();
        }
        if (enviarEmail) {
            emailTransacional.enviar(email, "Convite para a equipe do Arsenal Legal",
                    "Seu código de convite é " + codigo + ". Acesse a página de login com este endereço e informe"
                            + " o código para ativar sua conta. O convite é válido por 15 minutos.");
        }
        return new ConviteEmitido(enviarEmail ? null : codigo, enviarEmail);
    }

    public boolean pendente(String endereco) {
        return !em.createNativeQuery("""
                SELECT 1 FROM convite_administrador WHERE email=:email AND expira_em>now() AND tentativas>0
                  AND NOT EXISTS (SELECT 1 FROM usuario WHERE lower(email_login)=:email)
                """).setParameter("email",endereco.strip().toLowerCase(Locale.ROOT)).getResultList().isEmpty();
    }

    @Transactional
    public boolean ativar(AtivarConviteDTO dto) {
        String email = dto.email().strip().toLowerCase(Locale.ROOT);
        var rows = em.createNativeQuery("""
                SELECT codigo_hash, enviado_por_email FROM convite_administrador
                WHERE email=:email AND expira_em>now() AND tentativas>0 FOR UPDATE
                """).setParameter("email",email).getResultList();
        if (rows.isEmpty() || usuarios.findByEmailNormalizado(email).isPresent()) return false;
        Object[] convite = (Object[]) rows.get(0);
        boolean enviadoPorEmail = Boolean.TRUE.equals(convite[1]);
        if (!MessageDigest.isEqual(hash(email,dto.codigo()).getBytes(StandardCharsets.US_ASCII),
                convite[0].toString().getBytes(StandardCharsets.US_ASCII))) {
            em.createNativeQuery("UPDATE convite_administrador SET tentativas=tentativas-1 WHERE email=:email")
                    .setParameter("email",email).executeUpdate();
            return false;
        }
        String cpfNorm = validador.normalizarEValidarCpf(dto.cpf());
        if (!em.createQuery("SELECT 1 FROM Pessoa p WHERE p.cpf = :cpf")
                .setParameter("cpf", cpfNorm)
                .getResultList().isEmpty()) {
            throw new ConflitoNegocioException("Já existe uma conta cadastrada com este CPF. Utilize um CPF distinto para a conta administrativa.");
        }
        Administrador admin = new Administrador();
        admin.setNomeCompleto(dto.nomeCompleto().strip());
        admin.setCpf(cpfNorm);
        admin.setDataNascimento(dto.dataNascimento());
        admin.setDataAdmissao(LocalDate.now());
        admin.setAlcadaEstornoFinanceiro(false);
        admin.setMatriculaInterna("ADM-" + UUID.randomUUID().toString().substring(0,18));
        var ids = em.createNativeQuery("SELECT permissao FROM convite_permissao WHERE email=:email", Integer.class)
                .setParameter("email", email).getResultList();
        for (Object id : ids) admin.getPermissoes().add(PermissaoAdministrativa.valueOf((Integer) id));
        administradores.persist(admin);
        Usuario u = new Usuario();
        u.setPessoa(admin);
        u.setEmailLogin(email);
        u.setEmailVerificado(enviadoPorEmail);
        u.setPerfis(Set.of(PerfilUsuario.ADMINISTRADOR));
        usuarios.persistAndFlush(u);
        em.createNativeQuery("DELETE FROM convite_administrador WHERE email=:email").setParameter("email",email).executeUpdate();
        String sub = identity.criarUsuario(admin.getNomeCompleto(),email,dto.senha(),"ADMINISTRADOR",enviadoPorEmail);
        try {
            u.setIdentidadeSubject(sub);
            usuarios.flush();
        } catch (RuntimeException ex) {
            identity.removerUsuario(sub);
            throw ex;
        }
        return true;
    }
}
