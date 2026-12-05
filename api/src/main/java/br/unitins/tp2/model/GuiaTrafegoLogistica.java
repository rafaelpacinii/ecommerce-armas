package br.unitins.tp2.model;

import java.time.Instant;
import java.time.LocalDate;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "guia_trafego_logistica")
public class GuiaTrafegoLogistica extends DefaultEntity {
    @ManyToOne(optional = false)
    @JoinColumn(name = "pedido_id", nullable = false)
    private Pedido pedido;

    @ManyToOne
    @JoinColumn(name = "conferida_por_admin_id")
    private Administrador conferidaPorAdmin;

    @Column(name = "numero_guia", nullable = false, unique = true, length = 50)
    private String numeroGuia;

    @Column(name = "tipo_guia", nullable = false)
    private TipoGuiaTransito tipoGuia;

    @Column(name = "orgao_emissor", nullable = false)
    private OrgaoRegulador orgaoEmissor;

    @Column(name = "codigo_verificacao", nullable = false, length = 60)
    private String codigoVerificacao;

    @Column(name = "origem_trajeto", nullable = false, length = 255)
    private String origemTrajeto;

    @Column(name = "destino_acervo", nullable = false, length = 255)
    private String destinoAcervo;

    @Column(name = "numeros_serie_acobertados", nullable = false, length = 300)
    private String numerosSerieAcobertados;

    @Column(name = "valida_de", nullable = false)
    private LocalDate validaDe;

    @Column(name = "valida_ate", nullable = false)
    private LocalDate validaAte;

    @Column(name = "arma_desmuniciada_confirmada", nullable = false)
    private Boolean armaDesmuniciadaConfirmada = true;

    @Column(name = "arquivo_guia_url", length = 2048)
    private String arquivoGuiaUrl;

    @Column(name = "conferida_em")
    private Instant conferidaEm;

    public Pedido getPedido() { return pedido; }
    public void setPedido(Pedido pedido) { this.pedido = pedido; }
    public Administrador getConferidaPorAdmin() { return conferidaPorAdmin; }
    public void setConferidaPorAdmin(Administrador conferidaPorAdmin) { this.conferidaPorAdmin = conferidaPorAdmin; }
    public String getNumeroGuia() { return numeroGuia; }
    public void setNumeroGuia(String numeroGuia) { this.numeroGuia = numeroGuia; }
    public TipoGuiaTransito getTipoGuia() { return tipoGuia; }
    public void setTipoGuia(TipoGuiaTransito tipoGuia) { this.tipoGuia = tipoGuia; }
    public OrgaoRegulador getOrgaoEmissor() { return orgaoEmissor; }
    public void setOrgaoEmissor(OrgaoRegulador orgaoEmissor) { this.orgaoEmissor = orgaoEmissor; }
    public String getCodigoVerificacao() { return codigoVerificacao; }
    public void setCodigoVerificacao(String codigoVerificacao) { this.codigoVerificacao = codigoVerificacao; }
    public String getOrigemTrajeto() { return origemTrajeto; }
    public void setOrigemTrajeto(String origemTrajeto) { this.origemTrajeto = origemTrajeto; }
    public String getDestinoAcervo() { return destinoAcervo; }
    public void setDestinoAcervo(String destinoAcervo) { this.destinoAcervo = destinoAcervo; }
    public String getNumerosSerieAcobertados() { return numerosSerieAcobertados; }
    public void setNumerosSerieAcobertados(String numerosSerieAcobertados) { this.numerosSerieAcobertados = numerosSerieAcobertados; }
    public LocalDate getValidaDe() { return validaDe; }
    public void setValidaDe(LocalDate validaDe) { this.validaDe = validaDe; }
    public LocalDate getValidaAte() { return validaAte; }
    public void setValidaAte(LocalDate validaAte) { this.validaAte = validaAte; }
    public Boolean getArmaDesmuniciadaConfirmada() { return armaDesmuniciadaConfirmada; }
    public void setArmaDesmuniciadaConfirmada(Boolean armaDesmuniciadaConfirmada) { this.armaDesmuniciadaConfirmada = armaDesmuniciadaConfirmada; }
    public String getArquivoGuiaUrl() { return arquivoGuiaUrl; }
    public void setArquivoGuiaUrl(String arquivoGuiaUrl) { this.arquivoGuiaUrl = arquivoGuiaUrl; }
    public Instant getConferidaEm() { return conferidaEm; }
    public void setConferidaEm(Instant conferidaEm) { this.conferidaEm = conferidaEm; }
}
