package br.unitins.tp2.service;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.*;
import java.util.Map;
import io.quarkus.test.junit.QuarkusTest;
import io.quarkus.test.junit.TestProfile;
import java.net.http.*;
import io.quarkus.test.security.TestSecurity;
import io.quarkus.test.security.oidc.Claim;
import io.quarkus.test.security.oidc.OidcSecurity;
import org.junit.jupiter.api.Test;

@QuarkusTest
@TestProfile(NotificacoesIT.Profile.class)
@org.junit.jupiter.api.TestMethodOrder(org.junit.jupiter.api.MethodOrderer.OrderAnnotation.class)
class NotificacoesIT {
    public static class Profile extends EstoqueIT.Profile {
        @Override
        public Map<String, String> getConfigOverrides() {
            var config = new java.util.HashMap<>(super.getConfigOverrides());
            config.put("pagamentos.simulacao.habilitada", "true");
            config.put("stripe.secret-key", "fixture");
            return config;
        }
    }

    @jakarta.inject.Inject javax.sql.DataSource dataSource;

    private io.restassured.response.Response checkout(int modelo, int quantidade) {
        var dados = Map.of("chaveCheckout", java.util.UUID.randomUUID(), "enderecoId", 1,
                "modalidadeEntregaId", 1, "unidadeRetiradaId", 1, "declaracaoTermosLegaisAceita", true,
                "itens", java.util.List.of(Map.of("armaId", modelo, "quantidade", quantidade)));
        return given().contentType("application/json").body(dados).post("/pedidos");
    }

    @Test
    @TestSecurity(user = "cliente", roles = "CLIENTE")
    @OidcSecurity(claims = @Claim(key = "sub", value = "00000000-0000-4000-8000-000000000002"))
    @org.junit.jupiter.api.Order(1)
    void envio() throws Exception {
        try (var c = dataSource.getConnection(); var sql = c.createStatement()) {
            sql.executeUpdate("update usuario set status_conta=1 where id=2");
            sql.executeUpdate("update credencial_habilitacao set tipo_credencial=2,status_validacao=3,data_validade=current_date+30");
        }
        given().get("/admin/notificacoes").then().statusCode(403);
        var hoje = java.time.LocalDate.now();
        var cred = new java.util.HashMap<String,Object>(Map.of("tipoCredencialId",2,"numeroCredencial","CAC-789123",
                "orgaoEmissorId",1,"ufOuRegiaoMilitar","TO","dataEmissao",hoje.toString(),
                "possuiDeclaracaoSegurancaAcervo",true,"principal",false));
        given().contentType("application/json").body(cred).post("/clientes/me/credenciais").then().statusCode(400);
        cred.put("dataValidade",hoje.toString());
        int credId = given().contentType("application/json").body(cred).post("/clientes/me/credenciais")
                .then().statusCode(201).extract().path("id");
        cred.put("dataValidade",hoje.plusDays(1).toString());
        given().contentType("application/json").body(cred).put("/clientes/me/credenciais/"+credId)
                .then().statusCode(200).body("statusValidacao.id",is(2));
        given().contentType("application/json").body(cred).put("/clientes/me/credenciais/9999999")
                .then().statusCode(404);
        int id = checkout(2,1).then().statusCode(201).extract().path("id");
        given().contentType("application/json").body(Map.of("formaPagamentoId",1,
                "chaveIdempotencia",java.util.UUID.randomUUID()))
                .post("/pedidos/{id}/pagamentos/stripe",id).then().statusCode(201);
        try (var c = dataSource.getConnection(); var sql = c.createStatement()) {
            sql.executeUpdate("update pedido set status=4 where id="+id);
        }
        var bytes = new java.io.ByteArrayOutputStream();
        javax.imageio.ImageIO.write(new java.awt.image.BufferedImage(16,16,1),"png",bytes);
        String url = given().queryParam("pedidoId",id).multiPart("arquivo","teste.png",bytes.toByteArray(),"image/png")
                .post("/arquivos/upload/documentos").then().statusCode(201).extract().path("url");
        var doc = new java.util.HashMap<String,Object>(Map.of("tipoDocumentoId",5,"numeroDocumento","CRAF-12345678",
                "orgaoEmissorId",1,"dataEmissao",hoje.toString(),"arquivoUrl",url));
        String path = "/pedidos/"+id+"/conformidade/documentos";
        given().contentType("application/json").body(doc).post(path).then().statusCode(400);
        doc.put("dataValidade", hoje.minusDays(1).toString());
        given().contentType("application/json").body(doc).post(path).then().statusCode(400);
        doc.put("dataValidade",hoje.toString());
        doc.put("tipoDocumentoId",4);
        given().contentType("application/json").body(doc).post(path).then().statusCode(409);
        doc.put("tipoDocumentoId",5);
        given().contentType("application/json").body(doc).post(path).then().statusCode(201);
        var guia = Map.of("numeroGuia","GT-PF-2026-123456","tipoGuiaId",1,"orgaoEmissorId",1,
                "codigoVerificacao","TESTE","origemTrajeto","A","destinoAcervo","B","validaDe",hoje.toString(),
                "validaAte",hoje.toString(),"armaDesmuniciadaConfirmada",true,"arquivoGuiaUrl",url);
        var rotaGuia = "/pedidos/"+id+"/conformidade/guia-trafego";
        given().contentType("application/json").body(guia).post(rotaGuia).then().statusCode(201);
        given().contentType("application/json").body(guia).post(rotaGuia).then().statusCode(409);
        try (var c = dataSource.getConnection(); var sql = c.createStatement()) {
            sql.executeUpdate("update documento_conformidade set status_validacao=4 where numero_documento='GT-PF-2026-123456'");
        }
        given().contentType("application/json").body(guia).post(rotaGuia).then().statusCode(201)
                .body("guiasTrafego", hasSize(1));
        given().contentType("application/json").body(doc).post(path).then().statusCode(409);
    }

    @Test @org.junit.jupiter.api.Order(2)
    @TestSecurity(user = "admin", roles = "ADMINISTRADOR")
    @OidcSecurity(claims = @Claim(key = "sub", value = "00000000-0000-4000-8000-000000000003"))
    void filaELeitura() {
        given().get("/admin/pendencias-abertas").then().statusCode(200)
                .body("grupo",hasItems("Credenciais de clientes","Documentos de pedidos"));
        given().get("/admin/dashboard/resumo").then().statusCode(200).body("credenciaisAguardandoAnalise",greaterThan(0));
        String path = "/admin/notificacoes";
        int id = given().get(path).then().statusCode(200).body("naoLidas",greaterThanOrEqualTo(3))
                .body("notificacoes.titulo",hasItem("Credencial atualizada"))
                .body("notificacoes.tipo",hasItems("CREDENCIAL_CLIENTE_ENVIADA","DOCUMENTO_PEDIDO_ENVIADO","NOVO_PEDIDO","PAGAMENTO_CONFIRMADO"))
                .extract().path("notificacoes[0].id");
        given().patch(path+"/"+id+"/lida").then().statusCode(204);
        given().get(path).then().body("notificacoes[0].lida",is(true));
        given().patch(path+"/ler-todas").then().statusCode(204);
        given().get(path).then().body("naoLidas",is(0));
    }

    @jakarta.inject.Inject NotificacoesService service;
    @io.quarkus.test.common.http.TestHTTPResource("/admin/notificacoes/stream") java.net.URI stream;

    @Test @org.junit.jupiter.api.Order(3)
    @org.junit.jupiter.api.Timeout(15)
    @TestSecurity(user = "admin", roles = "ADMINISTRADOR")
    @OidcSecurity(claims = @Claim(key = "sub", value = "00000000-0000-4000-8000-000000000003"))
    void streamAposCommit() throws Exception {
        var response = HttpClient.newHttpClient().send(HttpRequest.newBuilder(stream)
                .header("Accept","text/event-stream").build(), HttpResponse.BodyHandlers.ofLines());
        try (var lines = response.body()) {
            org.junit.jupiter.api.Assertions.assertEquals(200,response.statusCode());
            var data = lines.filter(l -> l.startsWith("data:")).map(l -> l.substring(5).strip()).iterator();
            org.junit.jupiter.api.Assertions.assertEquals("heartbeat",data.next());
            io.quarkus.narayana.jta.QuarkusTransaction.requiringNew().run(() -> service.atualizar(false));
            org.junit.jupiter.api.Assertions.assertEquals("atualizar",data.next());
        }
    }

    @Test @org.junit.jupiter.api.Order(4)
    @TestSecurity(user = "admin", roles = "ADMINISTRADOR")
    @OidcSecurity(claims = @Claim(key = "sub", value = "00000000-0000-4000-8000-000000000003"))
    void grantsFilterBothEndpoints() throws Exception {
        try (var c = dataSource.getConnection(); var sql = c.createStatement()) {
            sql.executeUpdate("delete from administrador_permissao where permissao=2");
        }
        given().get("/admin/notificacoes").then().statusCode(200)
                .body("notificacoes.tipo",not(hasItem("CREDENCIAL_CLIENTE_ENVIADA")));
        given().get("/admin/pendencias-abertas").then().statusCode(200)
                .body("grupo",not(hasItem("Credenciais de clientes")))
                .body("grupo",hasItem("Documentos de pedidos"));
    }
}
