package br.unitins.tp2;

import static org.junit.jupiter.api.Assertions.*;

import java.io.IOException;
import java.io.OutputStream;
import java.lang.reflect.Field;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.Optional;
import java.util.concurrent.atomic.AtomicBoolean;
import br.unitins.tp2.exception.AutenticacaoException;
import br.unitins.tp2.service.KeycloakIdentityService;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.Test;

class KeycloakIdentityServiceTest {

    @Test
    void autenticaCriaUsuarioERevogaSessaoNoKeycloakViaBackend() throws Exception {
        AtomicBoolean logoutChamado = new AtomicBoolean(false);
        AtomicBoolean roleAtribuida = new AtomicBoolean(false);

        String header = Base64.getUrlEncoder().withoutPadding()
                .encodeToString("{\"alg\":\"RS256\"}".getBytes(StandardCharsets.UTF_8));
        String payload = Base64.getUrlEncoder().withoutPadding()
                .encodeToString(("{\"sub\":\"kc-user-99\",\"email\":\"cac@teste.local\","
                        + "\"realm_access\":{\"roles\":[\"CLIENTE\"]}}").getBytes(StandardCharsets.UTF_8));
        String fakeJwt = header + "." + payload + ".sig";

        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        int port = server.getAddress().getPort();

        server.createContext("/realms/ecommerce-armas/protocol/openid-connect/token", ex -> {
            String body = new String(ex.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
            if (body.contains("password=errada")) {
                responder(ex, 401, "{\"error\":\"invalid_grant\"}");
                return;
            }
            responder(ex, 200, "{\"access_token\":\"" + fakeJwt
                    + "\",\"refresh_token\":\"ref-123\",\"expires_in\":3600,\"refresh_expires_in\":28800}");
        });

        server.createContext("/realms/ecommerce-armas/protocol/openid-connect/logout", ex -> {
            logoutChamado.set(true);
            ex.sendResponseHeaders(204, -1);
            ex.close();
        });

        server.createContext("/admin/realms/ecommerce-armas/users", ex -> {
            String path = ex.getRequestURI().getPath();
            if ("POST".equals(ex.getRequestMethod()) && path.endsWith("/users")) {
                ex.getResponseHeaders().add("Location",
                        "http://127.0.0.1:" + port + "/admin/realms/ecommerce-armas/users/kc-novo-01");
                ex.sendResponseHeaders(201, -1);
                ex.close();
            } else if ("POST".equals(ex.getRequestMethod()) && path.endsWith("/role-mappings/realm")) {
                roleAtribuida.set(true);
                ex.sendResponseHeaders(204, -1);
                ex.close();
            } else {
                ex.sendResponseHeaders(204, -1);
                ex.close();
            }
        });

        server.createContext("/admin/realms/ecommerce-armas/roles/CLIENTE", ex ->
                responder(ex, 200, "{\"id\":\"role-cli-1\",\"name\":\"CLIENTE\"}"));

        server.start();
        try {
            KeycloakIdentityService svc = new KeycloakIdentityService();
            setField(svc, "serverUrl", "http://127.0.0.1:" + port);
            setField(svc, "realm", "ecommerce-armas");
            setField(svc, "clientId", "ecommerce-armas-backend");
            setField(svc, "clientSecret", Optional.of("segredo-teste"));
            setField(svc, "mapper", new ObjectMapper());

            var tokenSet = svc.autenticar("cac@teste.local", "Cliente@Armas2026!");
            assertEquals("kc-user-99", tokenSet.subject());
            assertEquals("cac@teste.local", tokenSet.email());
            assertTrue(tokenSet.realmRoles().contains("CLIENTE"));

            assertThrows(AutenticacaoException.class,
                    () -> svc.autenticar("cac@teste.local", "errada"));

            String novoSub = svc.criarUsuarioCliente("João Silva", "joao@teste.local", "SenhaForte@2026");
            assertEquals("kc-novo-01", novoSub);
            assertTrue(roleAtribuida.get());

            svc.encerrarSessao("ref-123");
            assertTrue(logoutChamado.get());
        } finally {
            server.stop(0);
        }
    }

    private static void responder(com.sun.net.httpserver.HttpExchange ex, int status, String json)
            throws IOException {
        byte[] bytes = json.getBytes(StandardCharsets.UTF_8);
        ex.getResponseHeaders().add("Content-Type", "application/json");
        ex.sendResponseHeaders(status, bytes.length);
        try (OutputStream os = ex.getResponseBody()) {
            os.write(bytes);
        }
    }

    private static void setField(Object target, String name, Object val) throws Exception {
        Field f = target.getClass().getDeclaredField(name);
        f.setAccessible(true);
        f.set(target, val);
    }
}
