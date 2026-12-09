package br.unitins.tp2.service;

import java.io.IOException;
import java.math.BigInteger;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.Signature;
import java.security.interfaces.RSAPublicKey;
import java.time.Instant;
import java.util.Arrays;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import org.eclipse.microprofile.config.inject.ConfigProperty;

@ApplicationScoped
public class AssercaoAcessoEmail {
    static final String EMISSOR = "http://api:8080/auth/email";
    static final String PROVEDOR = "ecommerce-email";
    private static final Base64.Encoder BASE64 = Base64.getUrlEncoder().withoutPadding();

    @Inject ObjectMapper mapper;
    @ConfigProperty(name = "auth.email.login.enabled", defaultValue = "false") boolean habilitado;

    private final String keyId = UUID.randomUUID().toString();
    private final KeyPair chaves = gerarChaves();

    boolean habilitado() {
        return habilitado;
    }

    public Map<String, Object> jwks() {
        if (!habilitado) return Map.of("keys", List.of());
        RSAPublicKey publica = (RSAPublicKey) chaves.getPublic();
        return Map.of("keys", List.of(Map.of("kty", "RSA", "alg", "RS256", "use", "sig", "kid", keyId,
                "n", inteiro(publica.getModulus()), "e", inteiro(publica.getPublicExponent()))));
    }

    String assinar(String subject, String audience) {
        if (!habilitado) throw EmailTransacional.indisponivel();
        Instant agora = Instant.now();
        try {
            String header = BASE64.encodeToString(mapper.writeValueAsBytes(Map.of("alg", "RS256", "kid", keyId)));
            String payload = BASE64.encodeToString(mapper.writeValueAsBytes(Map.of(
                    "iss", EMISSOR, "sub", subject, "aud", audience, "jti", UUID.randomUUID().toString(),
                    "iat", agora.getEpochSecond(), "exp", agora.plusSeconds(45).getEpochSecond())));
            String conteudo = header + "." + payload;
            Signature assinatura = Signature.getInstance("SHA256withRSA");
            assinatura.initSign(chaves.getPrivate());
            assinatura.update(conteudo.getBytes(StandardCharsets.US_ASCII));
            return conteudo + "." + BASE64.encodeToString(assinatura.sign());
        } catch (IOException | GeneralSecurityException e) {
            throw new IllegalStateException("Could not sign the email login assertion.", e);
        }
    }

    private static KeyPair gerarChaves() {
        try {
            KeyPairGenerator gerador = KeyPairGenerator.getInstance("RSA");
            gerador.initialize(2048);
            return gerador.generateKeyPair();
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException("Could not create the email login key.", e);
        }
    }

    private static String inteiro(BigInteger numero) {
        byte[] bytes = numero.toByteArray();
        return BASE64.encodeToString(bytes[0] == 0 ? Arrays.copyOfRange(bytes, 1, bytes.length) : bytes);
    }
}
