package br.unitins.tp2.repository;

import br.unitins.tp2.model.Administrador;
import io.quarkus.hibernate.orm.panache.PanacheRepository;
import jakarta.enterprise.context.ApplicationScoped;

@ApplicationScoped
public class AdministradorRepository implements PanacheRepository<Administrador> {
    public void bloquearEquipe() {
        getEntityManager().createNativeQuery("SELECT id FROM administrador ORDER BY id FOR UPDATE").getResultList();
    }
}
