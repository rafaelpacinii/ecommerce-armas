package br.unitins.tp2.repository;

import java.util.UUID;
import br.unitins.tp2.model.EventoMensageriaProcessado;
import io.quarkus.hibernate.orm.panache.PanacheRepository;
import jakarta.enterprise.context.ApplicationScoped;

@ApplicationScoped
public class EventoMensageriaProcessadoRepository implements PanacheRepository<EventoMensageriaProcessado> {
    public boolean registrarSeInedito(UUID eventoId, String fila, Long pedidoId) {
        return getEntityManager().createNativeQuery("""
                INSERT INTO evento_mensageria_processado (evento_id, fila, pedido_id)
                VALUES (:eventoId, :fila, :pedidoId)
                ON CONFLICT ON CONSTRAINT uk_evento_mensageria_fila DO NOTHING
                """)
                .setParameter("eventoId", eventoId)
                .setParameter("fila", fila)
                .setParameter("pedidoId", pedidoId)
                .executeUpdate() == 1;
    }
}
