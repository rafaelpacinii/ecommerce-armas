package br.unitins.tp2.repository;

import java.time.Instant;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.persistence.EntityManager;
import jakarta.persistence.Query;
import static br.unitins.tp2.dto.PedidoCatalogoDTO.*;

@ApplicationScoped
public class PedidoCatalogoRepository {
    private static final String COLUNAS = "id, perfil, modalidade, etapa, pagamento, criado_em, atualizado_em";
    private static final String DISPONIVEL = """
            (SELECT count(*) FROM sim_unidade u
              WHERE u.produto_codigo = p.codigo AND u.status = 'DISPONIVEL')
            """;

    public record Pedido(Resumo resumo, String nota, Horario horario, Instant expiraEm) {}

    @Inject EntityManager em;

    public List<Produto> catalogo() {
        return linhas(em.createNativeQuery("""
                SELECT p.codigo, p.nome, p.exige_analise, p.preco_centavos,
                """ + DISPONIVEL + " FROM sim_produto p WHERE p.publicado AND p.exige_analise ORDER BY p.codigo")).stream()
                .map(PedidoCatalogoRepository::produto).toList();
    }

    public Produto produto(String codigo, boolean bloquear) {
        if (bloquear) {
            em.createNativeQuery("SELECT codigo FROM sim_produto WHERE codigo = :codigo AND publicado AND exige_analise FOR UPDATE")
                    .setParameter("codigo", codigo).getResultList();
        }
        return linhas(em.createNativeQuery("""
                SELECT p.codigo, p.nome, p.exige_analise, p.preco_centavos,
                """ + DISPONIVEL + " FROM sim_produto p WHERE p.codigo = :codigo AND p.publicado AND p.exige_analise")
                .setParameter("codigo", codigo)).stream().map(PedidoCatalogoRepository::produto).findFirst().orElse(null);
    }

    public void inserir(UUID id, Long cliente, Perfil perfil, Modalidade modalidade, Instant agora) {
        em.createNativeQuery("""
                INSERT INTO sim_pedido(id, cliente_id, perfil, modalidade, etapa, pagamento,
                  criado_em, expira_em, atualizado_em)
                VALUES (:id, :cliente, :perfil, :modalidade, 'AGUARDANDO_PAGAMENTO', 'PENDENTE', :agora, :expira, :agora)
                """).setParameter("id", id).setParameter("cliente", cliente)
                .setParameter("perfil", perfil.name()).setParameter("modalidade", modalidade.name())
                .setParameter("agora", agora).setParameter("expira", agora.plusSeconds(30 * 60)).executeUpdate();
    }

    public record CheckoutStripe(String sessao, String url, String intencao, String estorno) {}

    public CheckoutStripe checkoutStripe(UUID pedido) {
        return linhas(em.createNativeQuery("""
                SELECT sessao_id, url, intencao_id, estorno_id FROM sim_checkout_stripe WHERE pedido_id = :pedido
                """).setParameter("pedido", pedido)).stream()
                .map(r -> new CheckoutStripe((String) r[0], (String) r[1], (String) r[2], (String) r[3]))
                .findFirst().orElse(null);
    }

    public void criarCheckoutStripe(UUID pedido, String sessaoId, String url) {
        em.createNativeQuery("""
                INSERT INTO sim_checkout_stripe(pedido_id, sessao_id, url) VALUES (:pedido, :sessao, :url)
                """).setParameter("pedido", pedido).setParameter("sessao", sessaoId)
                .setParameter("url", url).executeUpdate();
    }

    public void vincularIntencaoStripe(UUID pedido, String intencao) {
        em.createNativeQuery("UPDATE sim_checkout_stripe SET intencao_id = :intencao WHERE pedido_id = :pedido")
                .setParameter("pedido", pedido).setParameter("intencao", intencao).executeUpdate();
    }

    public void vincularEstornoStripe(UUID pedido, String estorno) {
        em.createNativeQuery("UPDATE sim_checkout_stripe SET estorno_id = :estorno WHERE pedido_id = :pedido")
                .setParameter("pedido", pedido).setParameter("estorno", estorno).executeUpdate();
    }

    public void inserirItem(UUID id, Produto produto, int quantidade) {
        em.createNativeQuery("""
                INSERT INTO sim_item(pedido_id, produto_codigo, quantidade, preco_centavos)
                VALUES (:id, :produto, :quantidade, :preco)
                """).setParameter("id", id).setParameter("produto", produto.codigo())
                .setParameter("quantidade", quantidade).setParameter("preco", produto.precoCentavos()).executeUpdate();
    }

    public Pedido pedido(UUID id, Long cliente, boolean bloquear) {
        String sql = "SELECT " + COLUNAS + ", nota, horario, expira_em FROM sim_pedido WHERE id = :id";
        if (cliente != null) sql += " AND cliente_id = :cliente";
        if (bloquear) sql += " FOR UPDATE";
        Query q = em.createNativeQuery(sql).setParameter("id", id);
        if (cliente != null) q.setParameter("cliente", cliente);
        return linhas(q).stream().map(r -> new Pedido(resumo(r), (String) r[7],
                r[8] == null ? null : Horario.valueOf((String) r[8]), instante(r[9])))
                .findFirst().orElse(null);
    }

    public Pagina listar(Long cliente, Etapa etapa, int pagina, int tamanho) {
        String filtro = " WHERE 1=1" + (cliente == null ? "" : " AND cliente_id = :cliente")
                + (etapa == null ? "" : " AND etapa = :etapa");
        Query resultado = em.createNativeQuery("SELECT " + COLUNAS + " FROM sim_pedido" + filtro
                + " ORDER BY atualizado_em DESC, id").setFirstResult(pagina * tamanho).setMaxResults(tamanho);
        Query total = em.createNativeQuery("SELECT count(*) FROM sim_pedido" + filtro);
        if (cliente != null) {
            resultado.setParameter("cliente", cliente);
            total.setParameter("cliente", cliente);
        }
        if (etapa != null) {
            resultado.setParameter("etapa", etapa.name());
            total.setParameter("etapa", etapa.name());
        }
        return new Pagina(linhas(resultado).stream().map(PedidoCatalogoRepository::resumo).toList(),
                ((Number) total.getSingleResult()).longValue(), pagina, tamanho);
    }

    public List<Item> itens(UUID id) {
        return linhas(em.createNativeQuery("""
                SELECT p.codigo, p.nome, i.quantidade, i.preco_centavos, p.exige_analise, (p.publicado AND p.exige_analise)
                FROM sim_item i JOIN sim_produto p ON p.codigo = i.produto_codigo
                WHERE i.pedido_id = :id ORDER BY p.codigo
                """).setParameter("id", id)).stream().map(r -> new Item((String) r[0], (String) r[1],
                numero(r[2]), numero(r[3]), (Boolean) r[4], (Boolean) r[5])).toList();
    }

    public int reservar(UUID id, Item item) {
        return em.createNativeQuery("""
                UPDATE sim_unidade SET pedido_id = :id, status = 'RESERVADA'
                WHERE serial IN (SELECT serial FROM sim_unidade WHERE produto_codigo = :codigo
                  AND status = 'DISPONIVEL' ORDER BY serial LIMIT :quantidade)
                """).setParameter("id", id).setParameter("codigo", item.codigo())
                .setParameter("quantidade", item.quantidade()).executeUpdate();
    }

    public void estadoUnidades(UUID id, String estado) {
        em.createNativeQuery("UPDATE sim_unidade SET status = :estado WHERE pedido_id = :id")
                .setParameter("id", id).setParameter("estado", estado).executeUpdate();
    }

    public List<Unidade> unidades(UUID id) {
        return linhas(em.createNativeQuery("SELECT serial, status FROM sim_unidade WHERE pedido_id = :id ORDER BY serial")
                .setParameter("id", id)).stream().map(r -> new Unidade((String) r[0], (String) r[1])).toList();
    }

    public Documento documentoAtual(UUID id, TipoDocumento etapa) {
        return linhas(em.createNativeQuery("""
                SELECT etapa, versao, amostra, decisao, motivo, enviado_em, revisado_em
                FROM sim_documento WHERE pedido_id = :id AND etapa = :etapa ORDER BY versao DESC LIMIT 1
                """).setParameter("id", id).setParameter("etapa", etapa.name())).stream()
                .map(PedidoCatalogoRepository::documento).findFirst().orElse(null);
    }

    public List<Documento> documentos(UUID id) {
        return linhas(em.createNativeQuery("""
                SELECT etapa, versao, amostra, decisao, motivo, enviado_em, revisado_em
                FROM sim_documento WHERE pedido_id = :id ORDER BY enviado_em, etapa, versao
                """).setParameter("id", id)).stream().map(PedidoCatalogoRepository::documento).toList();
    }

    public void inserirDocumento(UUID id, TipoDocumento etapa, Amostra amostra, Long autor, int versao) {
        em.createNativeQuery("""
                INSERT INTO sim_documento(pedido_id, etapa, versao, amostra, decisao, autor_id, enviado_em)
                VALUES (:id, :etapa, :versao, :amostra, 'PENDENTE', :autor, now())
                """).setParameter("id", id).setParameter("etapa", etapa.name()).setParameter("versao", versao)
                .setParameter("amostra", amostra.name()).setParameter("autor", autor).executeUpdate();
    }

    public void revisar(UUID id, Documento doc, String motivo) {
        em.createNativeQuery("""
                UPDATE sim_documento SET decisao = :decisao, motivo = :motivo, revisado_em = now()
                WHERE pedido_id = :id AND etapa = :etapa AND versao = :versao
                """).setParameter("id", id).setParameter("etapa", doc.etapa().name())
                .setParameter("versao", doc.versao()).setParameter("motivo", motivo)
                .setParameter("decisao", motivo == null ? "ACEITO" : "CORRIGIR").executeUpdate();
    }

    public void transicionar(UUID id, Etapa anterior, Etapa atual, Pagamento pagamento, String nota,
                      Horario horario, String autor, Long autorId, String descricao) {
        em.createNativeQuery("""
                UPDATE sim_pedido SET etapa = :etapa, pagamento = :pagamento, nota = :nota,
                  horario = :horario, atualizado_em = now() WHERE id = :id
                """).setParameter("id", id).setParameter("etapa", atual.name()).setParameter("pagamento", pagamento.name())
                .setParameter("nota", nota).setParameter("horario", horario == null ? null : horario.name()).executeUpdate();
        evento(id, anterior, atual, autor, autorId, descricao);
    }

    public void evento(UUID id, Etapa anterior, Etapa atual, String autor, Long autorId, String descricao) {
        em.createNativeQuery("""
                INSERT INTO sim_evento(pedido_id, autor_id, autor_tipo, anterior, atual, descricao, ocorrido_em)
                VALUES (:id, :autorId, :autor, :anterior, :atual, :descricao, now())
                """).setParameter("id", id).setParameter("autorId", autorId).setParameter("autor", autor)
                .setParameter("anterior", anterior == null ? null : anterior.name()).setParameter("atual", atual.name())
                .setParameter("descricao", descricao).executeUpdate();
    }

    public List<Evento> historico(UUID id) {
        return linhas(em.createNativeQuery("""
                SELECT autor_tipo, anterior, atual, descricao, ocorrido_em
                FROM sim_evento WHERE pedido_id = :id ORDER BY id
                """).setParameter("id", id)).stream().map(r -> new Evento("Simulador".equals(r[0]) ? "Sistema" : (String) r[0],
                r[1] == null ? null : Etapa.valueOf((String) r[1]), Etapa.valueOf((String) r[2]),
                descricaoHistorico((String) r[3]), instante(r[4]))).toList();
    }

    private static String descricaoHistorico(String descricao) {
        return switch (descricao) {
            case "Análise inicial aprovada e comprovante fictício emitido." ->
                    "Análise inicial aprovada e comprovante interno disponível.";
            case "Registro fictício aprovado e modalidade liberada." ->
                    "Registro conferido. Consulte as próximas ações.";
            default -> descricao;
        };
    }

    @SuppressWarnings("unchecked")
    private static List<Object[]> linhas(Query query) { return query.getResultList(); }

    private static Produto produto(Object[] r) {
        return new Produto((String) r[0], (String) r[1], (Boolean) r[2], numero(r[3]), numero(r[4]));
    }

    private static Resumo resumo(Object[] r) {
        return new Resumo((UUID) r[0], Perfil.valueOf((String) r[1]), Modalidade.valueOf((String) r[2]),
                Etapa.valueOf((String) r[3]), Pagamento.valueOf((String) r[4]), instante(r[5]), instante(r[6]));
    }

    private static Documento documento(Object[] r) {
        Amostra amostra = Amostra.valueOf((String) r[2]);
        return new Documento(TipoDocumento.valueOf((String) r[0]), numero(r[1]), amostra, amostra.previa(),
                (String) r[3], (String) r[4], instante(r[5]), instante(r[6]));
    }

    private static int numero(Object v) { return ((Number) v).intValue(); }

    private static Instant instante(Object v) {
        if (v == null) return null;
        if (v instanceof Instant instant) return instant;
        if (v instanceof OffsetDateTime offset) return offset.toInstant();
        return ((java.sql.Timestamp) v).toInstant();
    }
}
