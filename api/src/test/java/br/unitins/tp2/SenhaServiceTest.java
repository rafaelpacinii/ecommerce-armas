package br.unitins.tp2;

import static org.junit.jupiter.api.Assertions.*;

import br.unitins.tp2.service.SenhaService;
import org.junit.jupiter.api.Test;

class SenhaServiceTest {
    private static final String SEED_HASH =
            "pbkdf2-sha256-email-v1$600000$QXJtYXNWcHNTZWVkMjAyNg==$TscxpTiKZGprQKH4IEsiEYhMVOmY+KDqta/HuYg1ER4=";

    private final SenhaService service = new SenhaService();

    @Test
    void validaHashSeedDoAdministradorInicialDaMigracaoV4() {
        assertTrue(service.verificar("admin@ecommerce-armas.local", "Admin@Armas2026!", SEED_HASH));
        assertTrue(service.verificar("  ADMIN@ECOMMERCE-ARMAS.LOCAL ", "Admin@Armas2026!", SEED_HASH));
        assertFalse(service.verificar("admin@ecommerce-armas.local", "SenhaErrada123!", SEED_HASH));
        assertFalse(service.verificar("outro@ecommerce-armas.local", "Admin@Armas2026!", SEED_HASH));
    }

    @Test
    void geraHashesUnicosComSaltAleatorioEVerificaCorretamente() {
        String h1 = service.gerarHash("cliente@teste.br", "SegredoForte#2026");
        String h2 = service.gerarHash("cliente@teste.br", "SegredoForte#2026");
        assertNotEquals(h1, h2);
        assertTrue(service.verificar("cliente@teste.br", "SegredoForte#2026", h1));
        assertTrue(service.verificar("cliente@teste.br", "SegredoForte#2026", h2));
    }
}
