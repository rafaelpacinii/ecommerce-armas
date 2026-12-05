package br.unitins.tp2.repository;

import java.util.Locale;
import java.util.Optional;
import br.unitins.tp2.model.Usuario;
import io.quarkus.hibernate.orm.panache.PanacheRepository;
import jakarta.enterprise.context.ApplicationScoped;

@ApplicationScoped
public class UsuarioRepository implements PanacheRepository<Usuario> {
    public Optional<Usuario> findByEmailNormalizado(String email) {
        if (email == null) return Optional.empty();
        return find("LOWER(emailLogin) = ?1", email.strip().toLowerCase(Locale.ROOT)).firstResultOptional();
    }
}
