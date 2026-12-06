package br.unitins.tp2.repository;

import java.util.Locale;
import java.util.Optional;
import br.unitins.tp2.model.Usuario;
import io.quarkus.hibernate.orm.panache.PanacheRepository;
import jakarta.enterprise.context.ApplicationScoped;

@ApplicationScoped
public class UsuarioRepository implements PanacheRepository<Usuario> {
    public Optional<Usuario> findByEmailNormalizado(String email) {
        if (email == null || email.isBlank()) return Optional.empty();
        return find("LOWER(emailLogin) = ?1", email.strip().toLowerCase(Locale.ROOT)).firstResultOptional();
    }

    public Optional<Usuario> findBySubject(String subject) {
        if (subject == null || subject.isBlank()) return Optional.empty();
        return find("identidadeSubject = ?1", subject.strip()).firstResultOptional();
    }
}
