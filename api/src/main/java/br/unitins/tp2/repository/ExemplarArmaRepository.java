package br.unitins.tp2.repository;

import java.util.List;
import java.util.Optional;
import br.unitins.tp2.model.*;
import io.quarkus.hibernate.orm.panache.PanacheRepository;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.persistence.LockModeType;

@ApplicationScoped
public class ExemplarArmaRepository implements PanacheRepository<ExemplarArma> {
    public Optional<ExemplarArma> findByNumeroSerie(String serie) {
        return find("UPPER(numeroSerie) = UPPER(?1)", serie).firstResultOptional();
    }

    public List<ExemplarArma> travarReservas(ItemPedido item) {
        return find("reserva = ?1 order by id", item).withLock(LockModeType.PESSIMISTIC_WRITE).list();
    }

    public List<ExemplarArma> travarSeries(List<String> series) {
        return find("numeroSerie in ?1 order by id", series).withLock(LockModeType.PESSIMISTIC_WRITE).list();
    }

    @SuppressWarnings("unchecked")
    public List<ExemplarArma> lockDisponiveisPorArma(Long armaId, int limite) {
        return getEntityManager()
                .createNativeQuery("""
                        SELECT * FROM exemplar_arma WHERE arma_id = :armaId AND status_exemplar = 1
                        ORDER BY id LIMIT :limite FOR UPDATE SKIP LOCKED
                        """, ExemplarArma.class)
                .setParameter("armaId", armaId)
                .setParameter("limite", limite)
                .getResultList();
    }
}
