package br.unitins.tp2.repository;

import br.unitins.tp2.dto.CatalogoDTOs.MovimentoDTO;
import br.unitins.tp2.model.*;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.persistence.EntityManager;
import java.util.List;

@ApplicationScoped
public class MovimentacaoExemplarRepository {
    @Inject EntityManager em;

    public void registrar(ExemplarArma ex, StatusExemplarArma anterior, Pedido pedido,
                          Administrador admin, String motivo) {
        em.createNativeQuery("""
                INSERT INTO movimentacao_exemplar
                (exemplar_id, status_anterior, status_novo, pedido_id, admin_id, motivo, ocorrido_em)
                VALUES (?1, ?2, ?3, ?4, ?5, ?6, clock_timestamp())
                """)
                .setParameter(1, ex.getId())
                .setParameter(2, anterior == null ? null : anterior.getId())
                .setParameter(3, ex.getStatusExemplar().getId())
                .setParameter(4, pedido == null ? null : pedido.getId())
                .setParameter(5, admin == null ? null : admin.getId())
                .setParameter(6, motivo).executeUpdate();
    }

    public boolean possuiVinculo(Long id) {
        return Boolean.TRUE.equals(em.createNativeQuery("""
                SELECT EXISTS (SELECT FROM movimentacao_exemplar
                WHERE exemplar_id = ?1 AND (pedido_id IS NOT NULL OR status_novo IN (2,3,4)))
                """).setParameter(1, id).getSingleResult());
    }

    @SuppressWarnings("unchecked")
    public List<MovimentoDTO> historico(Long id) {
        return em.createNativeQuery("""
                SELECT status_anterior, status_novo, pedido_id, admin_id, motivo, ocorrido_em
                FROM movimentacao_exemplar WHERE exemplar_id = ?1 ORDER BY ocorrido_em DESC, id DESC
                """, MovimentoDTO.class).setParameter(1, id).getResultList();
    }
}
