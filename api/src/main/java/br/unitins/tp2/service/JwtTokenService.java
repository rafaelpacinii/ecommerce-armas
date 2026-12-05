package br.unitins.tp2.service;

import java.time.Duration;
import java.util.Set;
import java.util.stream.Collectors;
import br.unitins.tp2.model.PerfilUsuario;
import br.unitins.tp2.model.Usuario;
import io.smallrye.jwt.build.Jwt;
import jakarta.enterprise.context.ApplicationScoped;
import org.eclipse.microprofile.config.inject.ConfigProperty;

@ApplicationScoped
public class JwtTokenService {
    @ConfigProperty(name = "mp.jwt.verify.issuer", defaultValue = "ecommerce-armas-jwt")
    String issuer;

    @ConfigProperty(name = "jwt.access-token-ttl-seconds", defaultValue = "3600")
    long ttlSeconds;

    public String gerarAccessToken(Usuario usuario) {
        Set<String> groups = usuario.getPerfis().stream()
                .map(PerfilUsuario::name)
                .collect(Collectors.toSet());
        return Jwt.issuer(issuer)
                .subject(String.valueOf(usuario.getId()))
                .upn(usuario.getEmailLogin())
                .claim("nome", usuario.getPessoa().getNomeCompleto())
                .claim("trocaSenhaObrigatoria", Boolean.TRUE.equals(usuario.getTrocaSenhaObrigatoria()))
                .groups(groups)
                .expiresIn(Duration.ofSeconds(ttlSeconds))
                .sign();
    }

    public long getTtlSeconds() {
        return ttlSeconds;
    }
}
