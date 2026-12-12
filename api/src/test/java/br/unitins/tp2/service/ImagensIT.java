package br.unitins.tp2.service;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.*;
import static org.junit.jupiter.api.Assertions.assertArrayEquals;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import io.quarkus.test.junit.QuarkusTest;
import io.quarkus.test.junit.TestProfile;
import io.quarkus.test.security.TestSecurity;
import io.quarkus.test.security.oidc.Claim;
import io.quarkus.test.security.oidc.OidcSecurity;
import org.junit.jupiter.api.Test;

@QuarkusTest
@TestProfile(ImagensIT.Profile.class)
class ImagensIT {
    public static class Profile extends EstoqueIT.Profile {
        @Override public Map<String, String> getConfigOverrides() {
            var config = new HashMap<>(super.getConfigOverrides());
            String port = System.getProperty("fixture.s3.port", "");
            if (!port.matches("[0-9]{4,5}")) throw new IllegalStateException("Use disposable loopback S3.");
            config.put("storage.r2.enabled", "true");
            config.put("storage.r2.endpoint", "http://127.0.0.1:" + port);
            config.put("storage.r2.bucket", "fixture-images");
            config.put("storage.r2.access-key-id", "fixture");
            config.put("storage.r2.secret-access-key", "fixture-only");
            config.put("storage.r2.public-url", "");
            return config;
        }
    }

    private String upload(String destino) {
        byte[] png = java.util.Base64.getDecoder().decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==");
        String url = given().multiPart("arquivo", "foto.png", png, "image/png").post("/arquivos/upload/" + destino)
                .then().statusCode(201).body("url", startsWith("/arquivos/" + destino + "/")).extract().path("url");
        assertArrayEquals(png, given().get(url).then().statusCode(200).contentType("image/png").extract().asByteArray());
        return url;
    }

    @Test
    @TestSecurity(user = "admin", roles = "ADMINISTRADOR")
    @OidcSecurity(claims = @Claim(key = "sub", value = "00000000-0000-4000-8000-000000000003"))
    void salvaLogoEGaleria() {
        String logo = upload("marcas");
        var marcas = given().get("/admin/marcas").then().statusCode(200).extract().jsonPath();
        Map<String, Object> marca = marcas.getMap("[0]");
        marca.put("paisOrigemId", marcas.getInt("[0].paisOrigem.id"));
        marca.put("logomarcaUrl", logo);
        given().contentType("application/json").body(marca).put("/admin/marcas/" + marca.get("id"))
                .then().statusCode(200).body("logomarcaUrl", is(logo));
        given().get("/admin/marcas").then().statusCode(200).body("logomarcaUrl", hasItem(logo));

        String foto = upload("armas");
        String path = "/admin/armas/1";
        var modelo = given().get(path).then().statusCode(200).extract().jsonPath();
        Map<String, Object> dto = modelo.getMap("");
        for (String campo : List.of("marca", "categoria", "calibre", "paisFabricacao", "materialArmacao",
                "materialCanoFerrolho", "acabamento", "sistemaMira", "especie", "classificacaoLegal",
                "regimeFuncionamento", "sistemaAcao", "tipoAlimentacao", "tipoAlma", "sentidoRaias", "destreza")) {
            if (dto.get(campo) != null) dto.put(campo + "Id", modelo.getInt(campo + ".id"));
        }
        String anterior = modelo.getString("imagens[0].url");
        dto.put("imagens", List.of(Map.of("url", foto, "textoAlternativo", "Nova", "capa", true, "ordem", 0),
                Map.of("url", anterior, "textoAlternativo", "Anterior", "capa", false, "ordem", 1)));
        given().contentType("application/json").body(dto).put(path).then().statusCode(200);
        var salvo = given().get(path).then().statusCode(200).body("imagens.url", contains(foto, anterior))
                .body("imagens.capa", contains(true, false)).extract().jsonPath();
        dto.put("versao", salvo.getLong("versao"));
        dto.put("imagens", List.of());
        given().contentType("application/json").body(dto).put(path).then().statusCode(200);
        given().get(path).then().statusCode(200).body("imagens", empty());
    }
}
