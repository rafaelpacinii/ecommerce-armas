package br.unitins.tp2.repository;

import java.util.List;
import java.util.Optional;
import br.unitins.tp2.model.Arma;
import io.quarkus.hibernate.orm.panache.PanacheRepository;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.persistence.LockModeType;

@ApplicationScoped
public class ArmaRepository implements PanacheRepository<Arma> {
    public Optional<Arma> findBySku(String sku) {
        return find("UPPER(sku) = UPPER(?1)", sku).firstResultOptional();
    }

    public List<Arma> lockByIdsOrdenados(List<Long> idsOrdenados) {
        return getEntityManager()
                .createQuery("SELECT a FROM Arma a WHERE a.id IN :ids ORDER BY a.id ASC", Arma.class)
                .setParameter("ids", idsOrdenados)
                .setLockMode(LockModeType.PESSIMISTIC_WRITE)
                .getResultList();
    }
}
