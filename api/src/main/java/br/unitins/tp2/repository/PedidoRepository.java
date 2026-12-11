package br.unitins.tp2.repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import br.unitins.tp2.model.Pedido;
import br.unitins.tp2.model.StatusPedido;
import io.quarkus.hibernate.orm.panache.PanacheRepository;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.persistence.LockModeType;

@ApplicationScoped
public class PedidoRepository implements PanacheRepository<Pedido> {
    public Optional<Pedido> findByChaveCheckout(UUID chave) {
        return find("chaveCheckout = ?1", chave).firstResultOptional();
    }

    public Optional<Pedido> buscarPorCodigo(String codigo) {
        return find("codigoPedido", codigo).firstResultOptional();
    }

    public Optional<Pedido> buscarPorCodigoDoCliente(String codigo, Long clienteId) {
        return find("codigoPedido = ?1 AND cliente.id = ?2", codigo, clienteId).firstResultOptional();
    }

    public Optional<Pedido> lockById(Long id) {
        return Optional.ofNullable(getEntityManager().find(Pedido.class, id, LockModeType.PESSIMISTIC_WRITE));
    }

    public List<Pedido> listarExpiradosPendentes(Instant agora, int max) {
        return find("status = ?1 AND expiraPagamentoEm < ?2 ORDER BY id ASC",
                StatusPedido.AGUARDANDO_PAGAMENTO, agora).page(0, max).list();
    }
}
