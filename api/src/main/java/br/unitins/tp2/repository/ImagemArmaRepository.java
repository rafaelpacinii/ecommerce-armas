package br.unitins.tp2.repository;

import br.unitins.tp2.model.ImagemArma;
import io.quarkus.hibernate.orm.panache.PanacheRepository;
import jakarta.enterprise.context.ApplicationScoped;

@ApplicationScoped
public class ImagemArmaRepository implements PanacheRepository<ImagemArma> {
    public java.util.stream.Stream<String> urlsEmUso() {
        return getEntityManager().createQuery("""
                select url from ImagemArma
                union all select logomarcaUrl from Marca where logomarcaUrl is not null
                union all select siteOficial from Marca where siteOficial is not null
                union all select urlRastreioPadrao from TransportadoraPce where urlRastreioPadrao is not null
                union all select danfeUrl from NotaFiscalPedido where danfeUrl is not null
                union all select arquivoGuiaUrl from GuiaTrafegoLogistica where arquivoGuiaUrl is not null
                union all select arquivoUrl from DocumentoConformidade where arquivoUrl is not null
                union all select comprovanteUrl from Pagamento where comprovanteUrl is not null
                """, String.class).setHint("org.hibernate.fetchSize", 256).getResultStream();
    }

    public void bloquearVinculo() {
        getEntityManager().createNativeQuery("select 1 from pg_advisory_xact_lock_shared(83019, 1)").getSingleResult();
    }

    public void bloquearExclusao() {
        getEntityManager().createNativeQuery("select 1 from pg_advisory_xact_lock(83019, 1)").getSingleResult();
    }

    public boolean reservada(String nome) {
        return !getEntityManager().createNativeQuery("select 1 from imagem_r2_exclusao where chave in (:produto, :marca)")
                .setParameter("produto", "armas/" + nome).setParameter("marca", "marcas/" + nome).getResultList().isEmpty();
    }

    public void reservar(String chave) {
        getEntityManager().createNativeQuery("insert into imagem_r2_exclusao (chave) values (:chave) on conflict do nothing")
                .setParameter("chave", chave).executeUpdate();
    }

}
