package br.unitins.tp2.repository;

import br.unitins.tp2.model.NotificacaoAdmin;
import io.quarkus.hibernate.orm.panache.PanacheRepository;
import jakarta.enterprise.context.ApplicationScoped;
import java.util.List;

@ApplicationScoped
public class NotificacaoAdminRepository implements PanacheRepository<NotificacaoAdmin> {
    private static final String VISIVEIS = """
            from notificacao_admin n
            left join notificacao_admin_leitura l on l.notificacao_id=n.id and l.administrador_id=:admin
            where ((:pedidos and n.pedido_id is not null) or (:clientes and n.cliente_id is not null))
            """;

    private jakarta.persistence.Query consulta(String sql, Long admin, boolean pedidos, boolean clientes) {
        return getEntityManager().createNativeQuery(sql).setParameter("admin", admin)
                .setParameter("pedidos", pedidos).setParameter("clientes", clientes);
    }

    @SuppressWarnings("unchecked")
    public List<Object[]> recentes(Long admin, boolean pedidos, boolean clientes) {
        return consulta("""
                select n.id,n.tipo,n.titulo,n.pedido_id,n.cliente_id,n.criada_em,l.lida_em is not null,
                       count(*) filter (where l.lida_em is null) over ()
                """ + VISIVEIS + " order by n.id desc limit 50", admin, pedidos, clientes).getResultList();
    }

    public void ler(Long admin, boolean pedidos, boolean clientes, Long id) {
        var query = consulta("""
                insert into notificacao_admin_leitura(administrador_id,notificacao_id)
                select :admin,n.id
                """ + VISIVEIS + " and l.lida_em is null" + (id == null ? "" : " and n.id=:id")
                + " on conflict do nothing", admin, pedidos, clientes);
        if (id != null) query.setParameter("id", id);
        query.executeUpdate();
    }

    @SuppressWarnings("unchecked")
    public List<Object[]> pendencias(boolean pedidos, boolean clientes) {
        return getEntityManager().createNativeQuery("""
                select 'Credenciais de clientes' as grupo, c.cliente_id as alvo, p.nome_completo as titulo, c.id
                  from credencial_habilitacao c join pessoa p on p.id=c.cliente_id
                 where :clientes and c.status_validacao=2
                union all
                select 'Documentos de pedidos', p.id, p.codigo_pedido || ' · ' ||
                       case d.tipo_documento when 4 then 'Autorização' when 5 then 'CRAF'
                            when 6 then 'Guia de Tráfego' else 'Documento' end, d.id
                  from documento_conformidade d join processo_conformidade pc on pc.id=d.processo_conformidade_id
                  join pedido p on p.id=pc.pedido_id
                 where :pedidos and p.status in (2,3,4) and d.status_validacao=2
                union all
                select 'Pedidos', p.id, p.codigo_pedido || case when p.status=4 then ' · Liberação'
                       else ' · Faturamento' end, p.id
                  from pedido p join processo_conformidade pc on pc.pedido_id=p.id
                  join documento_conformidade d on d.processo_conformidade_id=pc.id
                 where :pedidos and d.status_validacao=3 and d.data_validade>=current_date
                   and ((p.status in (2,3) and d.tipo_documento=4) or (p.status=4 and d.tipo_documento in (5,6)))
                 group by p.id having count(distinct d.tipo_documento)=case when p.status=4 then 2 else 1 end
                union all
                select 'Alertas de 48 h', p.id, p.codigo_pedido || ' · Comunicação pendente', p.id
                  from pedido p join processo_conformidade pc on pc.pedido_id=p.id
                 where :pedidos and p.status between 1 and 6 and pc.venda_comunicada_em is null
                   and pc.prazo_limite_48h <= current_timestamp + interval '12 hours'
                order by 1,4
                """).setParameter("pedidos", pedidos).setParameter("clientes", clientes).getResultList();
    }
}
