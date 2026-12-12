package br.unitins.tp2.repository;

import java.time.Instant;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import br.unitins.tp2.exception.ValidationException;
import br.unitins.tp2.model.Pedido;
import br.unitins.tp2.model.StatusPedido;
import io.quarkus.hibernate.orm.panache.PanacheQuery;
import io.quarkus.hibernate.orm.panache.PanacheRepository;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.persistence.LockModeType;

@ApplicationScoped
public class PedidoRepository implements PanacheRepository<Pedido> {
    public boolean existeChaveNfe(String chave) {
        return count("notaFiscal.chaveAcessoNfe = ?1", chave) > 0;
    }

    public Optional<Pedido> findByChaveCheckout(UUID chave) {
        return find("chaveCheckout = ?1", chave).firstResultOptional();
    }

    public Optional<Pedido> buscarPorCodigo(String codigo) {
        return find("codigoPedido", codigo).firstResultOptional();
    }

    public Optional<Pedido> buscarPorCodigoDoCliente(String codigo, Long clienteId) {
        return find("codigoPedido = ?1 AND cliente.id = ?2", codigo, clienteId).firstResultOptional();
    }

    public Optional<Pedido> buscarPorIdDoCliente(Long id, Long clienteId) {
        return find("id = ?1 AND cliente.id = ?2", id, clienteId).firstResultOptional();
    }

    public List<Pedido> listarRecentesDoCliente(Long clienteId) {
        return find("cliente.id = ?1 ORDER BY criadoEm DESC", clienteId).list();
    }

    public PanacheQuery<Pedido> consultarDoCliente(Long clienteId, boolean maisRecentesPrimeiro) {
        String ordem = maisRecentesPrimeiro ? "criadoEm desc, id desc" : "criadoEm, id";
        return find("cliente.id = ?1 order by " + ordem, clienteId);
    }

    public List<Pedido> listarRecentes() {
        return find("ORDER BY criadoEm DESC").list();
    }

    public List<Pedido> listarRecentesPorStatus(StatusPedido status) {
        return find("status = ?1 ORDER BY criadoEm DESC", status).list();
    }

    public PanacheQuery<Pedido> consultarAdmin(String busca, Integer statusId, String ordenar) {
        String ordem = switch (ordenar == null || ordenar.isBlank() ? "recentes" : ordenar) {
            case "recentes" -> "p.criadoEm DESC, p.id DESC";
            case "antigos" -> "p.criadoEm ASC, p.id ASC";
            case "maior-valor" -> "p.valorTotal DESC, p.id DESC";
            case "menor-valor" -> "p.valorTotal ASC, p.id ASC";
            default -> throw new ValidationException("ordenar", "Ordenação inválida.");
        };
        StringBuilder jpql = new StringBuilder("FROM Pedido p WHERE 1 = 1");
        Map<String, Object> params = new HashMap<>();
        if (statusId != null) {
            jpql.append(" AND p.status = :status");
            params.put("status", StatusPedido.valueOf(statusId));
        }
        if (busca != null && !busca.isBlank()) {
            String termo = "%" + busca.strip().toLowerCase(Locale.ROOT) + "%";
            String cpf = busca.strip().replaceAll("[^0-9]", "");
            jpql.append(" AND (LOWER(p.codigoPedido) LIKE :termo OR LOWER(p.cliente.nomeCompleto) LIKE :termo");
            params.put("termo", termo);
            if (!cpf.isEmpty()) {
                jpql.append(" OR p.cliente.cpf LIKE :cpf");
                params.put("cpf", "%" + cpf + "%");
            }
            jpql.append(")");
        }
        return find("SELECT p " + jpql + " ORDER BY " + ordem, params);
    }

    public Optional<Pedido> lockById(Long id) {
        return Optional.ofNullable(getEntityManager().find(Pedido.class, id, LockModeType.PESSIMISTIC_WRITE));
    }

    public List<Pedido> listarExpiradosPendentes(Instant agora, int max) {
        return find("status = ?1 AND expiraPagamentoEm < ?2 ORDER BY id ASC",
                StatusPedido.AGUARDANDO_PAGAMENTO, agora).page(0, max).list();
    }
}
