package br.unitins.tp2.repository;

import java.util.List;
import java.util.Optional;
import br.unitins.tp2.model.ExemplarArma;
import br.unitins.tp2.model.StatusExemplarArma;
import io.quarkus.hibernate.orm.panache.PanacheRepository;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.persistence.LockModeType;

@ApplicationScoped
public class ExemplarArmaRepository implements PanacheRepository<ExemplarArma> {
    public Optional<ExemplarArma> findByNumeroSerie(String serie) {
        return find("UPPER(numeroSerie) = UPPER(?1)", serie).firstResultOptional();
    }

    public List<ExemplarArma> lockDisponiveisPorArma(Long armaId, int limite) {
        return getEntityManager()
                .createQuery("SELECT e FROM ExemplarArma e WHERE e.arma.id = :armaId AND e.statusExemplar = :st ORDER BY e.id ASC", ExemplarArma.class)
                .setParameter("armaId", armaId)
                .setParameter("st", StatusExemplarArma.DISPONIVEL)
                .setMaxResults(limite)
                .setLockMode(LockModeType.PESSIMISTIC_WRITE)
                .getResultList();
    }
}
