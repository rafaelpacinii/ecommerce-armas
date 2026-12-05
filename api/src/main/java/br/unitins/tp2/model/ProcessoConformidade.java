package br.unitins.tp2.model;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import jakarta.persistence.Version;

@Entity
@Table(name = "processo_conformidade")
public class ProcessoConformidade extends DefaultEntity {
    @OneToOne(optional = false)
    @JoinColumn(name = "pedido_id", nullable = false, unique = true)
    private Pedido pedido;

    @ManyToOne
    @JoinColumn(name = "analista_admin_id")
    private Administrador analistaAdmin;

    @Column(name = "protocolo_interno", nullable = false, unique = true, length = 30)
    private String protocoloInterno;

    @Column(name = "orgao_regulador", nullable = false)
    private OrgaoRegulador orgaoRegulador;

    @Column(name = "fase_atual", nullable = false)
    private FaseConformidadeLegal faseAtual = FaseConformidadeLegal.AGUARDANDO_AUTORIZACAO_COMPRA;

    @Column(name = "protocolo_venda_48h", length = 50)
    private String protocoloVenda48h;

    @Column(name = "venda_comunicada_em")
    private Instant vendaComunicadaEm;

    @Column(name = "prazo_limite_48h")
    private Instant prazoLimite48h;

    @Column(name = "aprovado_entrega_em")
    private Instant aprovadoEntregaEm;

    @Column(name = "parecer_geral", length = 1000)
    private String parecerGeral;

    @Version
    @Column(nullable = false)
    private Long versao = 0L;

    @OneToMany(mappedBy = "processoConformidade", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("submetidoEm DESC, id DESC")
    private List<DocumentoConformidade> documentos = new ArrayList<>();

    public Pedido getPedido() { return pedido; }
    public void setPedido(Pedido pedido) { this.pedido = pedido; }
    public Administrador getAnalistaAdmin() { return analistaAdmin; }
    public void setAnalistaAdmin(Administrador analistaAdmin) { this.analistaAdmin = analistaAdmin; }
    public String getProtocoloInterno() { return protocoloInterno; }
    public void setProtocoloInterno(String protocoloInterno) { this.protocoloInterno = protocoloInterno; }
    public OrgaoRegulador getOrgaoRegulador() { return orgaoRegulador; }
    public void setOrgaoRegulador(OrgaoRegulador orgaoRegulador) { this.orgaoRegulador = orgaoRegulador; }
    public FaseConformidadeLegal getFaseAtual() { return faseAtual; }
    public void setFaseAtual(FaseConformidadeLegal faseAtual) { this.faseAtual = faseAtual; }
    public String getProtocoloVenda48h() { return protocoloVenda48h; }
    public void setProtocoloVenda48h(String protocoloVenda48h) { this.protocoloVenda48h = protocoloVenda48h; }
    public Instant getVendaComunicadaEm() { return vendaComunicadaEm; }
    public void setVendaComunicadaEm(Instant vendaComunicadaEm) { this.vendaComunicadaEm = vendaComunicadaEm; }
    public Instant getPrazoLimite48h() { return prazoLimite48h; }
    public void setPrazoLimite48h(Instant prazoLimite48h) { this.prazoLimite48h = prazoLimite48h; }
    public Instant getAprovadoEntregaEm() { return aprovadoEntregaEm; }
    public void setAprovadoEntregaEm(Instant aprovadoEntregaEm) { this.aprovadoEntregaEm = aprovadoEntregaEm; }
    public String getParecerGeral() { return parecerGeral; }
    public void setParecerGeral(String parecerGeral) { this.parecerGeral = parecerGeral; }
    public Long getVersao() { return versao; }
    public void setVersao(Long versao) { this.versao = versao; }
    public List<DocumentoConformidade> getDocumentos() { return documentos; }
}
