package br.unitins.tp2.service;

import java.io.IOException;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Base64;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import br.unitins.tp2.exception.AutenticacaoException;
import br.unitins.tp2.exception.ConflitoNegocioException;
import br.unitins.tp2.exception.ValidationException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.annotation.PostConstruct;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import org.eclipse.microprofile.config.inject.ConfigProperty;
import org.jboss.logging.Logger;

@ApplicationScoped
public class KeycloakIdentityService {
    private static final Logger LOG = Logger.getLogger(KeycloakIdentityService.class);

    public record TokenSet(
            String accessToken,
            String refreshToken,
            long expiresIn,
            long refreshExpiresIn,
            String subject,
            String email,
            Set<String> realmRoles) {}

    @ConfigProperty(name = "keycloak.server-url", defaultValue = "http://localhost:8180")
    String serverUrl;

    @ConfigProperty(name = "keycloak.realm", defaultValue = "ecommerce-armas")
    String realm;

    @ConfigProperty(name = "keycloak.client-id", defaultValue = "ecommerce-armas-backend")
    String clientId;

    @ConfigProperty(name = "keycloak.client-secret")
    Optional<String> clientSecret = Optional.empty();

    @ConfigProperty(name = "keycloak.timeout-seconds", defaultValue = "10")
    int timeoutSeconds = 10;

    @Inject
    ObjectMapper mapper;

    @Inject AssercaoAcessoEmail assercaoEmail;

    private HttpClient http;

    @PostConstruct
    void init() {
        this.http = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(Math.max(2, timeoutSeconds)))
                .build();
    }

    private HttpClient client() {
        if (http == null) {
            init();
        }
        return http;
    }

    public TokenSet autenticar(String email, String senha) {
        String secret = exigirClientSecret();
        Map<String, String> form = new LinkedHashMap<>();
        form.put("grant_type", "password");
        form.put("client_id", clientId.strip());
        form.put("client_secret", secret);
        form.put("username", email);
        form.put("password", senha);
        form.put("scope", "openid profile email");

        HttpResponse<String> resp = enviarForm(tokenEndpoint(realm), form);
        if (resp.statusCode() == 400 || resp.statusCode() == 401) {
            throw new AutenticacaoException(401, "Não autorizado", "E-mail ou senha inválidos.");
        }
        if (resp.statusCode() != 200) {
            LOG.warnf("Keycloak token endpoint returned HTTP %d", resp.statusCode());
            throw provedorIndisponivel();
        }
        return extrairTokenSet(resp.body());
    }

    public TokenSet renovar(String refreshToken) {
        if (refreshToken == null || refreshToken.isBlank()) {
            throw new AutenticacaoException(401, "Sessão ausente", "Token de renovação não informado.");
        }
        String secret = exigirClientSecret();
        Map<String, String> form = new LinkedHashMap<>();
        form.put("grant_type", "refresh_token");
        form.put("client_id", clientId.strip());
        form.put("client_secret", secret);
        form.put("refresh_token", refreshToken.strip());

        HttpResponse<String> resp = enviarForm(tokenEndpoint(realm), form);
        if (resp.statusCode() == 400 || resp.statusCode() == 401) {
            throw new AutenticacaoException(401, "Sessão expirada", "Sua sessão expirou. Faça login novamente.");
        }
        if (resp.statusCode() != 200) {
            LOG.warnf("Keycloak refresh endpoint returned HTTP %d", resp.statusCode());
            throw provedorIndisponivel();
        }
        return extrairTokenSet(resp.body());
    }

    public void encerrarSessao(String refreshToken) {
        if (refreshToken == null || refreshToken.isBlank()) {
            return;
        }
        String secret = clientSecret.map(String::strip).filter(s -> !s.isEmpty()).orElse(null);
        if (secret == null) {
            return;
        }
        Map<String, String> form = new LinkedHashMap<>();
        form.put("client_id", clientId.strip());
        form.put("client_secret", secret);
        form.put("refresh_token", refreshToken.strip());
        try {
            enviarForm(logoutEndpoint(realm), form);
        } catch (RuntimeException e) {
            LOG.warn("Keycloak logout call failed; clearing local refresh cookie anyway.");
        }
    }

    public String criarUsuarioCliente(String nomeCompleto, String email, String senha) {
        return criarUsuario(nomeCompleto, email, senha, "CLIENTE");
    }

    String criarUsuario(String nomeCompleto, String email, String senha, String perfil) {
        return criarUsuario(nomeCompleto, email, senha, perfil, false);
    }

    String criarUsuario(String nomeCompleto, String email, String senha, String perfil, boolean emailVerificado) {
        String adminToken = obterTokenAdministrativo();
        String[] nomes = separarNome(nomeCompleto);

        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("username", email);
        payload.put("email", email);
        payload.put("firstName", nomes[0]);
        payload.put("lastName", nomes[1]);
        payload.put("enabled", true);
        payload.put("emailVerified", emailVerificado);
        payload.put("requiredActions", List.of());
        payload.put("credentials", List.of(Map.of(
                "type", "password",
                "value", senha,
                "temporary", false)));

        HttpResponse<String> resp = enviarJson("POST", adminBaseUrl() + "/users", adminToken, payload);
        if (resp.statusCode() == 409) {
            throw new ConflitoNegocioException("Já existe uma conta cadastrada com este e-mail no provedor de identidade.");
        }
        if (resp.statusCode() == 400) {
            throw new ValidationException("senha", "A senha não atende aos requisitos de segurança do Keycloak.");
        }
        if (resp.statusCode() != 201) {
            LOG.warnf("Keycloak user creation returned HTTP %d", resp.statusCode());
            throw provedorIndisponivel();
        }

        String loc = resp.headers().firstValue("Location").orElse("");
        int idx = loc.lastIndexOf('/');
        String userId = idx >= 0 ? loc.substring(idx + 1).strip() : "";
        if (userId.isEmpty()) {
            throw provedorIndisponivel();
        }

        try {
            atribuirRoleRealm(adminToken, userId, perfil);
            return userId;
        } catch (RuntimeException e) {
            removerUsuarioComToken(adminToken, userId);
            throw e;
        }
    }

    public void alterarSenhaUsuario(String keycloakUserId, String email, String senhaAtual, String novaSenha) {
        validarSenhaAtual(keycloakUserId, email, senhaAtual);
        redefinirSenha(obterTokenAdministrativo(), urlUsuario(keycloakUserId), novaSenha);
    }

    void validarSenhaAtual(String subject, String email, String senhaAtual) {
        TokenSet verificacao;
        try {
            verificacao = autenticar(email, senhaAtual);
        } catch (AutenticacaoException e) {
            if (e.getStatus() != 401) throw e;
            throw new ValidationException("senhaAtual", "A senha atual informada está incorreta.");
        }
        encerrarSessao(verificacao.refreshToken());
        if (!subject.equals(verificacao.subject())) {
            throw new ValidationException("senhaAtual", "A senha atual informada está incorreta.");
        }
    }

    void recuperarSenha(String subject, String email, String novaSenha) {
        String adminToken = obterTokenAdministrativo();
        String url = urlUsuario(subject);
        JsonNode usuario = usuarioRemoto(url, adminToken);
        if (!email.equalsIgnoreCase(usuario.path("email").asText()) || !usuario.path("enabled").asBoolean()) {
            throw new ValidationException("token", "O vínculo do e-mail mudou. Solicite um novo link.");
        }
        revogarSessoes(url, adminToken);
        redefinirSenha(adminToken, url, novaSenha);
    }

    void confirmarEmail(String subject, String atual, String novo) {
        String adminToken = obterTokenAdministrativo();
        String url = urlUsuario(subject);
        JsonNode usuario = usuarioRemoto(url, adminToken);
        String emailRemoto = usuario.path("email").asText();
        if ((!atual.equalsIgnoreCase(emailRemoto) && !novo.equalsIgnoreCase(emailRemoto))
                || !usuario.path("enabled").asBoolean()) {
            throw new ValidationException("token", "O vínculo do e-mail mudou. Solicite um novo link.");
        }
        if (!atual.equals(novo)) revogarSessoes(url, adminToken);
        HttpResponse<String> resp = enviarJson("PUT", url, adminToken,
                Map.of("username", novo, "email", novo, "emailVerified", true));
        if (resp.statusCode() == 409) {
            throw new ConflitoNegocioException("Já existe uma conta cadastrada com este e-mail.");
        }
        exigirSucesso(resp, "email update");
    }

    private void redefinirSenha(String adminToken, String urlUsuario, String novaSenha) {
        Map<String, Object> cred = Map.of(
                "type", "password",
                "value", novaSenha,
                "temporary", false);
        HttpResponse<String> resp = enviarJson(
                "PUT",
                urlUsuario + "/reset-password",
                adminToken,
                cred);
        if (resp.statusCode() == 400) {
            throw new ValidationException("novaSenha", "A nova senha não atende à política do Keycloak.");
        }
        if (resp.statusCode() < 200 || resp.statusCode() >= 300) {
            LOG.warnf("Keycloak reset-password returned HTTP %d", resp.statusCode());
            throw provedorIndisponivel();
        }
    }

    TokenSet autenticarPorEmail(String subject, String email) {
        String adminToken = obterTokenAdministrativo();
        String url = urlUsuario(subject);
        JsonNode usuario = usuarioRemoto(url, adminToken);
        if (!email.equalsIgnoreCase(usuario.path("email").asText())
                || !usuario.path("enabled").asBoolean() || !usuario.path("emailVerified").asBoolean()) {
            throw new ValidationException("email", "O endereço precisa ser confirmado para acessar por e-mail.");
        }
        vincularProvedorEmail(url, adminToken, subject);
        String endpoint = tokenEndpoint(realm);
        HttpResponse<String> resp = enviarForm(endpoint, Map.of(
                "grant_type", "urn:ietf:params:oauth:grant-type:jwt-bearer",
                "client_id", clientId.strip(),
                "client_secret", exigirClientSecret(),
                "scope", "openid profile email",
                "assertion", assercaoEmail.assinar(subject, endpoint)));
        exigirSucesso(resp, "email login");
        TokenSet tokens = extrairTokenSet(resp.body());
        if (!subject.equals(tokens.subject())) throw provedorIndisponivel();
        return tokens;
    }

    private void vincularProvedorEmail(String url, String adminToken, String subject) {
        String provedor = AssercaoAcessoEmail.PROVEDOR;
        String vinculos = url + "/federated-identity";
        JsonNode identidades = lerJson(enviarGet(vinculos, adminToken), "federated identity lookup");
        if (!identidades.isArray()) throw provedorIndisponivel();
        for (JsonNode identidade : identidades) {
            if (provedor.equals(identidade.path("identityProvider").asText())) {
                if (!subject.equals(identidade.path("userId").asText())) throw provedorIndisponivel();
                return;
            }
        }
        exigirSucesso(enviarJson("POST", vinculos + "/" + provedor, adminToken,
                Map.of("identityProvider", provedor, "userId", subject, "userName", subject)), "federated identity link");
    }

    private String urlUsuario(String subject) {
        return adminBaseUrl() + "/users/" + encodePath(subject);
    }

    private JsonNode usuarioRemoto(String url, String adminToken) {
        return lerJson(enviarGet(url, adminToken), "user lookup");
    }

    private JsonNode lerJson(HttpResponse<String> resp, String operacao) {
        exigirSucesso(resp, operacao);
        try {
            return mapper.readTree(resp.body());
        } catch (IOException e) {
            throw provedorIndisponivel();
        }
    }

    private void revogarSessoes(String url, String adminToken) {
        exigirSucesso(enviarJson("POST", url + "/logout", adminToken, Map.of()), "user logout");
    }

    private void exigirSucesso(HttpResponse<String> resp, String operacao) {
        if (resp.statusCode() < 200 || resp.statusCode() >= 300) {
            LOG.warnf("Keycloak %s returned HTTP %d", operacao, resp.statusCode());
            throw provedorIndisponivel();
        }
    }

    public void removerUsuario(String keycloakUserId) {
        if (keycloakUserId == null || keycloakUserId.isBlank()) {
            return;
        }
        try {
            String adminToken = obterTokenAdministrativo();
            removerUsuarioComToken(adminToken, keycloakUserId);
        } catch (RuntimeException e) {
            LOG.warn("Could not roll back Keycloak user after local DB failure.");
        }
    }

    private void atribuirRoleRealm(String adminToken, String userId, String roleName) {
        HttpResponse<String> roleResp = enviarGet(adminBaseUrl() + "/roles/" + encodePath(roleName), adminToken);
        if (roleResp.statusCode() != 200) {
            LOG.warnf("Keycloak role lookup (%s) returned HTTP %d", roleName, roleResp.statusCode());
            throw provedorIndisponivel();
        }
        try {
            JsonNode roleNode = mapper.readTree(roleResp.body());
            HttpResponse<String> mapResp = enviarJson(
                    "POST",
                    adminBaseUrl() + "/users/" + encodePath(userId) + "/role-mappings/realm",
                    adminToken,
                    List.of(roleNode));
            if (mapResp.statusCode() < 200 || mapResp.statusCode() >= 300) {
                LOG.warnf("Keycloak role assignment (%s) returned HTTP %d", roleName, mapResp.statusCode());
                throw provedorIndisponivel();
            }
        } catch (IOException e) {
            throw provedorIndisponivel();
        }
    }

    private void removerUsuarioComToken(String adminToken, String userId) {
        HttpRequest req = HttpRequest.newBuilder()
                .uri(URI.create(adminBaseUrl() + "/users/" + encodePath(userId)))
                .timeout(Duration.ofSeconds(Math.max(2, timeoutSeconds)))
                .header("Authorization", "Bearer " + adminToken)
                .DELETE()
                .build();
        try {
            client().send(req, HttpResponse.BodyHandlers.ofString());
        } catch (Exception ignored) {
        }
    }

    private String obterTokenAdministrativo() {
        String secret = clientSecret.map(String::strip).filter(s -> !s.isEmpty()).orElse(null);
        if (secret != null) {
            Map<String, String> form = new LinkedHashMap<>();
            form.put("grant_type", "client_credentials");
            form.put("scope", "kc-admin-api");
            form.put("client_id", clientId.strip());
            form.put("client_secret", secret);
            HttpResponse<String> resp = enviarForm(tokenEndpoint(realm), form);
            if (resp.statusCode() == 200) {
                return extrairTokenSet(resp.body()).accessToken();
            }
            LOG.warnf("Keycloak service-account token endpoint returned HTTP %d", resp.statusCode());
        }
        throw provedorIndisponivel();
    }

    TokenSet extrairTokenSet(String rawJson) {
        try {
            JsonNode node = mapper.readTree(rawJson);
            String access = node.path("access_token").asText("");
            if (access.isBlank()) {
                throw provedorIndisponivel();
            }
            String refresh = node.path("refresh_token").asText(null);
            long exp = node.path("expires_in").asLong(3600L);
            long refExp = node.path("refresh_expires_in").asLong(28800L);

            String sub = null;
            String email = null;
            Set<String> roles = new HashSet<>();
            String[] jwtParts = access.split("\\.");
            if (jwtParts.length >= 2) {
                byte[] decoded = Base64.getUrlDecoder().decode(jwtParts[1]);
                JsonNode claims = mapper.readTree(decoded);
                sub = claims.path("sub").asText(null);
                email = claims.path("email").asText(null);
                JsonNode rolesArr = claims.path("realm_access").path("roles");
                if (rolesArr.isArray()) {
                    for (JsonNode r : rolesArr) {
                        if (r.isTextual()) {
                            roles.add(r.asText());
                        }
                    }
                }
            }
            return new TokenSet(access, refresh, exp, refExp, sub, email, roles);
        } catch (IOException | IllegalArgumentException e) {
            throw provedorIndisponivel();
        }
    }

    private String exigirClientSecret() {
        return clientSecret.map(String::strip).filter(s -> !s.isEmpty())
                .orElseThrow(this::provedorIndisponivel);
    }

    private String baseServerUrl() {
        return serverUrl.strip().replaceAll("/+$", "");
    }

    private String tokenEndpoint(String targetRealm) {
        return baseServerUrl() + "/realms/" + encodePath(targetRealm) + "/protocol/openid-connect/token";
    }

    private String logoutEndpoint(String targetRealm) {
        return baseServerUrl() + "/realms/" + encodePath(targetRealm) + "/protocol/openid-connect/logout";
    }

    private String adminBaseUrl() {
        return baseServerUrl() + "/admin/realms/" + encodePath(realm);
    }

    private HttpResponse<String> enviarForm(String url, Map<String, String> params) {
        StringBuilder sb = new StringBuilder();
        for (Map.Entry<String, String> e : params.entrySet()) {
            if (sb.length() > 0) sb.append('&');
            sb.append(URLEncoder.encode(e.getKey(), StandardCharsets.UTF_8))
              .append('=')
              .append(URLEncoder.encode(e.getValue() == null ? "" : e.getValue(), StandardCharsets.UTF_8));
        }
        HttpRequest req = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .timeout(Duration.ofSeconds(Math.max(2, timeoutSeconds)))
                .header("Content-Type", "application/x-www-form-urlencoded")
                .header("Accept", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(sb.toString()))
                .build();
        return executar(req);
    }

    private HttpResponse<String> enviarJson(String metodo, String url, String bearer, Object body) {
        try {
            String json = mapper.writeValueAsString(body);
            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .timeout(Duration.ofSeconds(Math.max(2, timeoutSeconds)))
                    .header("Authorization", "Bearer " + bearer)
                    .header("Content-Type", "application/json")
                    .header("Accept", "application/json")
                    .method(metodo, HttpRequest.BodyPublishers.ofString(json))
                    .build();
            return executar(req);
        } catch (IOException e) {
            throw provedorIndisponivel();
        }
    }

    private HttpResponse<String> enviarGet(String url, String bearer) {
        HttpRequest req = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .timeout(Duration.ofSeconds(Math.max(2, timeoutSeconds)))
                .header("Authorization", "Bearer " + bearer)
                .header("Accept", "application/json")
                .GET()
                .build();
        return executar(req);
    }

    private HttpResponse<String> executar(HttpRequest req) {
        try {
            return client().send(req, HttpResponse.BodyHandlers.ofString());
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw provedorIndisponivel();
        } catch (IOException e) {
            LOG.warnf("Keycloak communication error: %s", e.getMessage());
            throw provedorIndisponivel();
        }
    }

    private String[] separarNome(String nomeCompleto) {
        String limpo = nomeCompleto == null ? "" : nomeCompleto.strip().replaceAll("\\s+", " ");
        int espaco = limpo.indexOf(' ');
        if (espaco < 0) {
            return new String[]{limpo.isEmpty() ? "Cliente" : limpo, "Arsenal"};
        }
        return new String[]{limpo.substring(0, espaco), limpo.substring(espaco + 1)};
    }

    private String encodePath(String segment) {
        return URLEncoder.encode(segment.strip(), StandardCharsets.UTF_8).replace("+", "%20");
    }

    private AutenticacaoException provedorIndisponivel() {
        return new AutenticacaoException(
                503,
                "Serviço de identidade indisponível",
                "Não foi possível comunicar com o servidor Keycloak OIDC no momento.");
    }
}
