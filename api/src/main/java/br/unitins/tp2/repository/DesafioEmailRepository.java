package br.unitins.tp2.repository;

import java.util.UUID;
import br.unitins.tp2.model.DesafioEmail;
import br.unitins.tp2.model.DesafioEmail.Finalidade;
import io.quarkus.hibernate.orm.panache.PanacheRepositoryBase;
import jakarta.enterprise.context.ApplicationScoped;

@ApplicationScoped
public class DesafioEmailRepository implements PanacheRepositoryBase<DesafioEmail, UUID> {
    public DesafioEmail localizar(Long usuarioId, Finalidade finalidade) {
        return find("usuarioId = ?1 and finalidade = ?2", usuarioId, finalidade).firstResult();
    }

    public Long localizarUsuario(UUID id, Finalidade finalidade) {
        return getEntityManager().createQuery("""
                select usuarioId from DesafioEmail where id = :id and finalidade = :finalidade
                """, Long.class).setParameter("id", id).setParameter("finalidade", finalidade)
                .getResultStream().findFirst().orElse(null);
    }
}
