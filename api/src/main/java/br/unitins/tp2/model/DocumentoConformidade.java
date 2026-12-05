package br.unitins.tp2.model;

import java.time.Instant;
import java.time.LocalDate;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.Version;

@Entity
@Table(name = "documento_conformidade")
public class DocumentoConformidade extends DefaultEntity {
    @ManyToOne(optional = false)
    @JoinColumn(name = "processo_conformidade_id", nullable = false)
    private ProcessoConformidade processoConformidade;

    @ManyToOne
    @JoinColumn(name = "avaliado_por_admin_id")
    private Administrador avaliadoPorAdmin;

    @Column(name = "tipo_documento", nullable = false)
    private TipoDocumentoLegal tipoDocumento;

    @Column(name = "numero_documento", nullable = false, length = 60)
    private String numeroDocumento;

    @Column(name = "orgao_emissor", nullable = false)
    private OrgaoRegulador orgaoEmissor;

    @Column(name = "uf_emissora", length = 2)
    private String ufEmissora;

    @Column(name = "data_emissao", nullable = false)
    private LocalDate dataEmissao;

    @Column(name = "data_validade")
    private LocalDate dataValidade;

    @Column(name = "arquivo_url", length = 2048)
    private String arquivoUrl;

    @Column(name = "nome_arquivo", length = 255)
    private String nomeArquivo;

    @Column(name = "mime_type", length = 80)
    private String mimeType;

    @Column(name = "status_validacao", nullable = false)
    private StatusValidacaoDocumento statusValidacao = StatusValidacaoDocumento.EM_ANALISE;

    @Column(name = "motivo_rejeicao", length = 500)
    private String motivoRejeicao;

    @Column(name = "submetido_em", nullable = false)
    private Instant submetidoEm;

    @Column(name = "avaliado_em")
    private Instant avaliadoEm;

    @Version
    @Column(nullable = false)
    private Long versao = 0L;

    public ProcessoConformidade getProcessoConformidade() { return processoConformidade; }
    public void setProcessoConformidade(ProcessoConformidade p) { this.processoConformidade = p; }
    public Administrador getAvaliadoPorAdmin() { return avaliadoPorAdmin; }
    public void setAvaliadoPorAdmin(Administrador avaliadoPorAdmin) { this.avaliadoPorAdmin = avaliadoPorAdmin; }
    public TipoDocumentoLegal getTipoDocumento() { return tipoDocumento; }
    public void setTipoDocumento(TipoDocumentoLegal tipoDocumento) { this.tipoDocumento = tipoDocumento; }
    public String getNumeroDocumento() { return numeroDocumento; }
    public void setNumeroDocumento(String numeroDocumento) { this.numeroDocumento = numeroDocumento; }
    public OrgaoRegulador getOrgaoEmissor() { return orgaoEmissor; }
    public void setOrgaoEmissor(OrgaoRegulador orgaoEmissor) { this.orgaoEmissor = orgaoEmissor; }
    public String getUfEmissora() { return ufEmissora; }
    public void setUfEmissora(String ufEmissora) { this.ufEmissora = ufEmissora; }
    public LocalDate getDataEmissao() { return dataEmissao; }
    public void setDataEmissao(LocalDate dataEmissao) { this.dataEmissao = dataEmissao; }
    public LocalDate getDataValidade() { return dataValidade; }
    public void setDataValidade(LocalDate dataValidade) { this.dataValidade = dataValidade; }
    public String getArquivoUrl() { return arquivoUrl; }
    public void setArquivoUrl(String arquivoUrl) { this.arquivoUrl = arquivoUrl; }
    public String getNomeArquivo() { return nomeArquivo; }
    public void setNomeArquivo(String nomeArquivo) { this.nomeArquivo = nomeArquivo; }
    public String getMimeType() { return mimeType; }
    public void setMimeType(String mimeType) { this.mimeType = mimeType; }
    public StatusValidacaoDocumento getStatusValidacao() { return statusValidacao; }
    public void setStatusValidacao(StatusValidacaoDocumento statusValidacao) { this.statusValidacao = statusValidacao; }
    public String getMotivoRejeicao() { return motivoRejeicao; }
    public void setMotivoRejeicao(String motivoRejeicao) { this.motivoRejeicao = motivoRejeicao; }
    public Instant getSubmetidoEm() { return submetidoEm; }
    public void setSubmetidoEm(Instant submetidoEm) { this.submetidoEm = submetidoEm; }
    public Instant getAvaliadoEm() { return avaliadoEm; }
    public void setAvaliadoEm(Instant avaliadoEm) { this.avaliadoEm = avaliadoEm; }
    public Long getVersao() { return versao; }
    public void setVersao(Long versao) { this.versao = versao; }
}
