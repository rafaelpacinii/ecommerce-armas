package br.unitins.tp2.service;

import static org.junit.jupiter.api.Assertions.*;

import java.math.BigInteger;
import java.nio.charset.StandardCharsets;
import java.security.KeyFactory;
import java.security.Signature;
import java.security.spec.RSAPublicKeySpec;
import java.time.Instant;
import java.util.Base64;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

class AssercaoAcessoEmailTest {
    @Test
    void signsShortLivedAssertionsForTheExistingIdentityWithThePublishedKey() throws Exception {
        var issuer = new AssercaoAcessoEmail();
        issuer.mapper = new ObjectMapper();
        issuer.habilitado = true;

        String audience = "http://keycloak:8080/realms/test/protocol/openid-connect/token";
        String[] parts = issuer.assinar("existing-subject", audience).split("\\.");
        var decoder = Base64.getUrlDecoder();
        var header = issuer.mapper.readTree(decoder.decode(parts[0]));
        var claims = issuer.mapper.readTree(decoder.decode(parts[1]));
        var jwk = issuer.mapper.valueToTree(issuer.jwks()).path("keys").get(0);
        var spec = new RSAPublicKeySpec(new BigInteger(1, decoder.decode(jwk.path("n").asText())),
                new BigInteger(1, decoder.decode(jwk.path("e").asText())));
        var signature = Signature.getInstance("SHA256withRSA");
        signature.initVerify(KeyFactory.getInstance("RSA").generatePublic(spec));
        signature.update((parts[0] + "." + parts[1]).getBytes(StandardCharsets.US_ASCII));

        assertTrue(signature.verify(decoder.decode(parts[2])));
        assertEquals(jwk.path("kid"), header.path("kid"));
        assertEquals("RS256", header.path("alg").asText());
        assertEquals(AssercaoAcessoEmail.EMISSOR, claims.path("iss").asText());
        assertEquals(audience, claims.path("aud").asText());
        assertEquals("existing-subject", claims.path("sub").asText());
        long expiry = claims.path("exp").asLong();
        assertTrue(expiry > Instant.now().getEpochSecond());
        assertEquals(45L, expiry - claims.path("iat").asLong());
        String[] another = issuer.assinar("existing-subject", audience).split("\\.");
        assertNotEquals(claims.path("jti"), issuer.mapper.readTree(decoder.decode(another[1])).path("jti"));
    }

    @Test
    void refusesToIssueAssertionsWhenEmailLoginIsDisabled() {
        var issuer = new AssercaoAcessoEmail();
        assertTrue(new ObjectMapper().valueToTree(issuer.jwks()).path("keys").isEmpty());
        assertThrows(br.unitins.tp2.exception.AutenticacaoException.class,
                () -> issuer.assinar("existing-subject", "test"));
    }
}
