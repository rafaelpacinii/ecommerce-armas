package br.unitins.tp2.repository;

import java.util.Optional;
import br.unitins.tp2.model.Pessoa;
import io.quarkus.hibernate.orm.panache.PanacheRepository;
import jakarta.enterprise.context.ApplicationScoped;

@ApplicationScoped
public class PessoaRepository implements PanacheRepository<Pessoa> {
    public Optional<Pessoa> findByCpf(String cpf) {
        return find("cpf = ?1", cpf).firstResultOptional();
    }
}
