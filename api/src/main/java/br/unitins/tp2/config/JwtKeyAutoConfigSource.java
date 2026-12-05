package br.unitins.tp2.config;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.util.Base64;
import java.util.Collections;
import java.util.HashMap;
import java.util.Map;
import java.util.Set;
import org.eclipse.microprofile.config.spi.ConfigSource;

public class JwtKeyAutoConfigSource implements ConfigSource {
    private static final Map<String, String> PROPS = init();

    private static Map<String, String> init() {
        Map<String, String> map = new HashMap<>();
        Path secretPriv = resolvePath(System.getenv("JWT_PRIVATE_KEY_PATH"), "/run/secrets/jwt_private_key");
        Path secretPub = resolvePath(System.getenv("JWT_PUBLIC_KEY_PATH"), "/run/secrets/jwt_public_key");
        try {
            if (secretPriv != null && secretPub != null) {
                map.put("smallrye.jwt.sign.key", Files.readString(secretPriv, StandardCharsets.UTF_8).strip());
                map.put("mp.jwt.verify.publickey", Files.readString(secretPub, StandardCharsets.UTF_8).strip());
                return Collections.unmodifiableMap(map);
            }
            KeyPairGenerator kpg = KeyPairGenerator.getInstance("RSA");
            kpg.initialize(2048);
            KeyPair kp = kpg.generateKeyPair();
            String privPem = "-----BEGIN PRIVATE KEY-----\n"
                    + Base64.getMimeEncoder(64, new byte[]{'\n'}).encodeToString(kp.getPrivate().getEncoded())
                    + "\n-----END PRIVATE KEY-----";
            String pubPem = "-----BEGIN PUBLIC KEY-----\n"
                    + Base64.getMimeEncoder(64, new byte[]{'\n'}).encodeToString(kp.getPublic().getEncoded())
                    + "\n-----END PUBLIC KEY-----";
            map.put("smallrye.jwt.sign.key", privPem);
            map.put("mp.jwt.verify.publickey", pubPem);
        } catch (Exception e) {
            throw new IllegalStateException("Failed to initialize RSA keypair for JWT", e);
        }
        return Collections.unmodifiableMap(map);
    }

    private static Path resolvePath(String envPath, String defaultDockerSecret) {
        if (envPath != null && !envPath.isBlank() && Files.isRegularFile(Path.of(envPath))) {
            return Path.of(envPath);
        }
        Path dockerSecret = Path.of(defaultDockerSecret);
        return Files.isRegularFile(dockerSecret) ? dockerSecret : null;
    }

    @Override public Map<String, String> getProperties() { return PROPS; }
    @Override public Set<String> getPropertyNames() { return PROPS.keySet(); }
    @Override public String getValue(String propertyName) { return PROPS.get(propertyName); }
    @Override public String getName() { return "JwtKeyAutoConfigSource"; }
    @Override public int getOrdinal() { return 350; }
}
