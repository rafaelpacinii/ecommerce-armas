package br.unitins.tp2.service;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.*;
import java.util.Map;
import java.util.List;
import br.unitins.tp2.model.PermissaoAdministrativa;
import io.quarkus.test.junit.QuarkusTest;
import io.quarkus.test.junit.TestProfile;
import io.quarkus.test.junit.QuarkusTestProfile;
import io.quarkus.test.security.TestSecurity;
import io.quarkus.test.security.oidc.Claim;
import io.quarkus.test.security.oidc.OidcSecurity;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.enterprise.inject.Alternative;
import org.junit.jupiter.api.Test;

@QuarkusTest
@TestProfile(EquipeIT.Profile.class)
class EquipeIT {
    public static class Profile implements QuarkusTestProfile {
        public Map<String, String> getConfigOverrides() {
            String jdbc = System.getProperty("quarkus.datasource.jdbc.url", "");
            if (!jdbc.matches("jdbc:postgresql://localhost:55439/staff[0-9]+"))
                throw new IllegalStateException("EquipeIT requires a disposable staff database on localhost:55439.");
            return Map.of("quarkus.flyway.migrate-at-start", "true", "keycloak.client-secret", "fixture",
                    "quarkus.datasource.active", "true", "quarkus.hibernate-orm.active", "true",
                    "quarkus.flyway.active", "true", "quarkus.oidc.enabled", "true", "quarkus.oidc.tenant-enabled", "false",
                    "quarkus.keycloak.devservices.enabled", "false", "auth.email.enabled", "false");
        }
        public java.util.Set<Class<?>> getEnabledAlternatives() { return java.util.Set.of(Identity.class); }
    }

    @Alternative
    @ApplicationScoped
    public static class Identity extends KeycloakIdentityService {
        @Override
        String criarUsuario(String nome, String email, String senha, String perfil, boolean verificado) {
            return "staff-fixture";
        }
    }

    @Test
    @TestSecurity(user = "admin", roles = "ADMINISTRADOR")
    @OidcSecurity(claims = @Claim(key = "sub", value = "00000000-0000-4000-8000-000000000003"))
    void conviteParcialEPromocao() {
        int id = given().get("/auth/me").then().statusCode(200).body("administradorGeral", is(true))
                .extract().path("pessoaId");
        var parcial = Map.of("permissoes", List.of("EQUIPE_ACESSOS"));
        String url = "/admin/equipe/{id}/permissoes";
        given().contentType("application/json").body(parcial).put(url, id).then().statusCode(409);
        String email = "equipe@example.org";
        String codigo = given().contentType("application/json")
                .body(Map.of("email", email, "permissoes", parcial.get("permissoes")))
                .post("/auth/convites").then().statusCode(200).extract().path("codigo");
        given().contentType("application/json").body(Map.of("email", email, "codigo", codigo,
                "nomeCompleto", "Equipe Teste", "cpf", "39053344705", "dataNascimento", "1990-01-01",
                "senha", "Fixture-12345")).post("/auth/convites/ativar").then().statusCode(204);
        int novo = given().get("/admin/equipe").then().statusCode(200)
                .body("find { it.email == 'equipe@example.org' }.permissoes", contains("EQUIPE_ACESSOS"))
                .extract().path("find { it.email == 'equipe@example.org' }.id");
        given().contentType("application/json").body(Map.of("permissoes", PermissaoAdministrativa.values()))
                .put(url, novo).then().statusCode(200).body("administradorGeral", is(true));
        given().contentType("application/json").body(parcial).put(url, id).then().statusCode(200);
        given().get("/auth/me").then().statusCode(200).body("administradorGeral", is(false))
                .body("permissoes", contains("EQUIPE_ACESSOS"));
        given().get("/admin/dashboard/resumo").then().statusCode(200).body("filaPrioritaria", empty());
        given().contentType("application/json")
                .body(Map.of("email", "outro@example.org", "permissoes", List.of("LOGISTICA")))
                .post("/auth/convites").then().statusCode(403);
        for (String rota : List.of("/admin/clientes", "/admin/marcas", "/admin/armas", "/admin/exemplares",
                "/admin/cupons", "/admin/transportadoras-pce", "/admin/pedidos",
                "/compras/equipe/pedidos", "/loja/equipe/pedidos"))
            given().get(rota).then().statusCode(403);
        given().contentType("application/json").body(Map.of("permissoes", PermissaoAdministrativa.values()))
                .put(url, id).then().statusCode(403);
    }
}
