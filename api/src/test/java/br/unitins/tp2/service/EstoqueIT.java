package br.unitins.tp2.service;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.*;
import java.util.Map;
import io.quarkus.test.junit.QuarkusTest;
import io.quarkus.test.junit.TestProfile;
import io.quarkus.test.junit.QuarkusTestProfile;
import io.quarkus.test.security.TestSecurity;
import io.quarkus.test.security.oidc.Claim;
import io.quarkus.test.security.oidc.OidcSecurity;
import org.junit.jupiter.api.Test;

@QuarkusTest
@TestProfile(EstoqueIT.Profile.class)
class EstoqueIT {
    public static class Profile implements QuarkusTestProfile {
        public Map<String, String> getConfigOverrides() {
            if (!System.getProperty("quarkus.datasource.jdbc.url", "").matches("jdbc:postgresql://localhost:[0-9]+/stock[0-9]+"))
                throw new IllegalStateException("Use a disposable stock database.");
            return Map.of("quarkus.arc.exclude-types", "br.unitins.tp2.messaging.PedidoEventoProducer",
                    "quarkus.flyway.migrate-at-start", "true", "keycloak.client-secret", "fixture",
                    "quarkus.datasource.active", "true", "quarkus.hibernate-orm.active", "true",
                    "quarkus.flyway.active", "true", "quarkus.oidc.enabled", "true", "quarkus.oidc.tenant-enabled", "false",
                    "quarkus.keycloak.devservices.enabled", "false", "auth.email.enabled", "false");
        }
    }

    @Test
    @TestSecurity(user = "admin", roles = "ADMINISTRADOR")
    @OidcSecurity(claims = @Claim(key = "sub", value = "00000000-0000-4000-8000-000000000003"))
    void edicao() {
        var dto = new java.util.HashMap<String,Object>(Map.of("armaId", 1, "numeroSerie", "TEST-" + System.nanoTime(),
                "loteFabricacao", "L", "anoFabricacao", 2026, "dataEntradaEstoque", "2026-12-01", "statusExemplarId", 1));
        given().contentType("application/json").body(Map.of()).put("/admin/armas/1")
                .then().statusCode(400).body("errors.field",hasItem(endsWith("versao")));
        var url = "/admin/exemplares";
        int saldo = given().get("/admin/armas/1").then().statusCode(200).extract().path("quantidadeEstoque");
        int id = given().contentType("application/json").body(dto).post(url).then().statusCode(201).extract().path("id");
        given().get("/admin/armas/1").then().statusCode(200).body("quantidadeEstoque",is(saldo + 1));
        given().contentType("application/json").body(dto).post(url).then().statusCode(409)
                .contentType("application/problem+json").body("detail", containsString("série"));
        url += "/" + id;
        given().contentType("application/json").body(dto).put(url).then().statusCode(400);
        dto.put("versao", 0);
        dto.put("statusExemplarId", 2);
        given().contentType("application/json").body(dto).put(url).then().statusCode(409);
        dto.put("statusExemplarId", 5);
        given().contentType("application/json").body(dto).put(url).then().statusCode(400);
        dto.put("motivo", "Inspeção");
        given().contentType("application/json").body(dto).put(url).then().statusCode(200).body("versao", is(1));
        given().get(url + "/movimentacoes").then().statusCode(200).body("statusNovo", contains(5, 1));
        given().get("/admin/armas/1").then().statusCode(200).body("quantidadeEstoque",is(saldo));
        given().contentType("application/json").body(dto).put(url).then().statusCode(409);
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
    void concorrencia() throws Exception {
        try (var c = dataSource.getConnection(); var sql = c.createStatement()) {
            sql.executeUpdate("update usuario set status_conta=1 where id=2");
            sql.executeUpdate("update credencial_habilitacao set tipo_credencial=2, status_validacao=3, data_validade=current_date+30");
            c.setAutoCommit(false);
            sql.executeQuery("select id from exemplar_arma where arma_id=2 order by id limit 1 for update");
            checkout(2, 2).then().log().ifValidationFails().statusCode(409)
                    .contentType("application/problem+json").body("detail", containsString("Estoque insuficiente"));
            c.rollback();
        }
        var inicio = new java.util.concurrent.CyclicBarrier(2);
        var pool = java.util.concurrent.Executors.newFixedThreadPool(2);
        try {
            java.util.concurrent.Callable<io.restassured.response.Response> compra = () -> {
                inicio.await(5, java.util.concurrent.TimeUnit.SECONDS);
                return checkout(2, 2);
            };
            var a = pool.submit(compra);
            var b = pool.submit(compra);
            var respostas = java.util.List.of(a.get(15, java.util.concurrent.TimeUnit.SECONDS),
                    b.get(15, java.util.concurrent.TimeUnit.SECONDS));
            org.junit.jupiter.api.Assertions.assertEquals(java.util.List.of(201,409),
                    respostas.stream().map(r -> r.statusCode()).sorted().toList());
            var criado = respostas.stream().filter(r -> r.statusCode()==201).findFirst().orElseThrow();
            criado.then().body("itens[0].numerosSerieReservados", empty());
            int id = criado.path("id");
            given().contentType("application/json").post("/pedidos/{id}/cancelamento", id).then().statusCode(200);
            try (var c = dataSource.getConnection(); var sql = c.createStatement();
                 var rs = sql.executeQuery("select estoque_disponivel(2), count(*) from movimentacao_exemplar where pedido_id="+id)) {
                rs.next();
                org.junit.jupiter.api.Assertions.assertEquals(2,rs.getInt(1));
                org.junit.jupiter.api.Assertions.assertEquals(4,rs.getInt(2));
            }
            int expirado = checkout(2, 1).then().statusCode(201).extract().path("id");
            try (var c = dataSource.getConnection(); var sql = c.createStatement()) {
                sql.executeUpdate("update pedido set expira_pagamento_em=now()-interval '1 minute' where id=" + expirado);
            }
            given().contentType("application/json").body(Map.of("chaveIdempotencia",java.util.UUID.randomUUID(),
                    "formaPagamentoId",1)).post("/pedidos/{id}/pagamentos/stripe", expirado)
                    .then().statusCode(409);
            try (var c = dataSource.getConnection(); var sql = c.createStatement();
                    var rs = sql.executeQuery("select estoque_disponivel(2),status from pedido where id="+expirado)) {
                rs.next();
                org.junit.jupiter.api.Assertions.assertEquals(2,rs.getInt(1));
                org.junit.jupiter.api.Assertions.assertEquals(9,rs.getInt(2));
            }
        } finally {
            pool.shutdownNow();
        }
    }

    @jakarta.inject.Inject PedidoComplianceService pedidos;
    @jakarta.inject.Inject jakarta.persistence.EntityManager em;

    @Test
    @TestSecurity(user = "admin", roles = "ADMINISTRADOR")
    @OidcSecurity(claims = @Claim(key = "sub", value = "00000000-0000-4000-8000-000000000003"))
    void faturamentoEDevolucao() throws Exception {
        long id;
        var series = new java.util.ArrayList<String>();
        var ids = new java.util.ArrayList<Long>();
        try (var c = dataSource.getConnection(); var sql = c.createStatement()) {
            var row = sql.executeQuery("""
                INSERT INTO pedido(cliente_id,codigo_pedido,chave_checkout,requisicao_hash,status,modalidade_entrega,
                  prazo_estimado_dias_uteis,criado_em,expira_pagamento_em,guarda_destinatario_titular,guarda_cpf_titular,
                  guarda_cep,guarda_logradouro,guarda_numero,guarda_bairro,guarda_municipio,guarda_uf)
                VALUES (2,'PED-2026-000045',gen_random_uuid(),'fixture',3,1,1,now(),now()+interval '1 day',
                  'Fixture','00000000000','00000000','Rua','1','Centro','Cidade','TO') RETURNING id
                """);
            row.next();
            id = row.getLong(1);
            sql.executeUpdate("""
                INSERT INTO item_pedido(pedido_id,arma_id,sku_snapshot,nome_arma_snapshot,modelo_snapshot,marca_snapshot,
                 calibre_snapshot,classificacao_legal_snapshot,acabamento_snapshot,quantidade,preco_unitario)
                VALUES(%d,6,'TEST','TEST','TEST','TEST','TEST',1,'TEST',2,100)
                """.formatted(id));
            sql.executeUpdate("insert into processo_conformidade(pedido_id,protocolo_interno,orgao_regulador,fase_atual) values("+id+",'fixture',1,2)");
            sql.executeUpdate("insert into anexo_privado values('fixture',"+id+",2)");
            sql.executeUpdate("""
                insert into documento_conformidade(processo_conformidade_id,tipo_documento,numero_documento,
                orgao_emissor,data_emissao,arquivo_url,status_validacao,submetido_em)
                select id,4,'fixture',1,current_date,'fixture',3,now() from processo_conformidade where pedido_id=%d
                """.formatted(id));
            var unidades = sql.executeQuery("select id,numero_serie from exemplar_arma where arma_id=6 order by id");
            while (unidades.next()) {
                ids.add(unidades.getLong(1));
                series.add(unidades.getString(2));
            }
        }
        io.quarkus.narayana.jta.QuarkusTransaction.requiringNew().run(() ->
                pedidos.reservar(em.find(br.unitins.tp2.model.Pedido.class, id).getItens().get(0)));
        var manual = Map.of("armaId",6,"versao",1,"statusExemplarId",1,"numeroSerie",series.get(0),
                "loteFabricacao","L","anoFabricacao",2026,"dataEntradaEstoque","2026-12-01","motivo","Teste");
        given().contentType("application/json").body(manual).put("/admin/exemplares/{id}",ids.get(0))
                .then().statusCode(409).body("detail", containsString("status"));
        String url = "/admin/pedidos/" + id;
        given().get(url).then().statusCode(200).body("itens[0].numerosSerieReservados", contains(series.get(0), series.get(1)));
        var nota = new java.util.HashMap<String,Object>(Map.of("numeroNota","12","serieNota","1","cfop","5102",
                "chaveAcessoNfe","0".repeat(44), "protocoloComunicacaoVenda48h","fixture"));
        nota.put("numerosSerie", java.util.List.of(series.get(0), series.get(0)));
        given().contentType("application/json").body(nota).post(url+"/faturamento-serie").then().statusCode(409);
        nota.put("numerosSerie", java.util.List.of(series.get(0), series.get(2)));
        given().contentType("application/json").body(nota).post(url+"/faturamento-serie").then().log().ifValidationFails()
                .statusCode(200).body("itens[0].numerosSerieAlocados", containsInAnyOrder(series.get(0), series.get(2)));
        given().contentType("application/json").body(Map.of("motivo","Retorno")).post(url+"/cancelar-nf-devolucao").then().statusCode(400);
        var fiscal = Map.of("motivo","Retorno","protocoloCancelamento","12345");
        given().contentType("application/json").body(fiscal).post(url+"/cancelar-nf-devolucao").then().log().ifValidationFails()
                .statusCode(200).body("notaFiscal.alocacaoEncerrada",is(true)).body("status.id",is(8)).body("itens[0].numerosSerieAlocados",containsInAnyOrder(series.get(0),series.get(2)));
        given().contentType("application/json").body(fiscal).post(url+"/cancelar-nf-devolucao").then().statusCode(409);
        String history = "/admin/exemplares/{id}/movimentacoes";
        given().get(history, ids.get(0)).then().body("statusNovo",contains(5,3,2,1));
        given().get(history, ids.get(1)).then().body("statusNovo",contains(1,2,1));
        given().get(history, ids.get(2)).then().body("statusNovo",contains(5,3,1));
        var alteracao = Map.of("armaId",6,"versao",2,"statusExemplarId",1,"numeroSerie","ALTERADA",
                "loteFabricacao","L","anoFabricacao",2026,"dataEntradaEstoque","2026-12-01");
        given().contentType("application/json").body(alteracao).put("/admin/exemplares/{id}",ids.get(1))
                .then().statusCode(409).body("detail", containsString("imutável"));
        try (var c = dataSource.getConnection(); var sql = c.createStatement()) {
            var erro = org.junit.jupiter.api.Assertions.assertThrows(java.sql.SQLException.class, () ->
                    sql.executeUpdate("update alocacao_exemplar_pedido set exemplar_arma_id=(select min(id) from exemplar_arma where arma_id=3)"));
            org.junit.jupiter.api.Assertions.assertEquals("23503", erro.getSQLState());
            org.junit.jupiter.api.Assertions.assertThrows(java.sql.SQLException.class, () ->
                    sql.executeUpdate("update movimentacao_exemplar set motivo='alterado'"));
        }
    }
}
