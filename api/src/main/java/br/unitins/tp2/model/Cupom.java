package br.unitins.tp2.model;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.persistence.Version;

@Entity
@Table(name = "cupom")
public class Cupom extends DefaultEntity {
    @Column(nullable = false, unique = true, length = 40)
    private String codigo;

    @Column(length = 300)
    private String descricao;

    @Column(name = "tipo_desconto", nullable = false)
    private TipoDesconto tipoDesconto;

    @Column(name = "valor_desconto", nullable = false, precision = 12, scale = 2)
    private BigDecimal valorDesconto;

    @Column(name = "valor_minimo_pedido", nullable = false, precision = 12, scale = 2)
    private BigDecimal valorMinimoPedido = BigDecimal.ZERO;

    @Column(name = "limite_usos")
    private Integer limiteUsos;

    @Column(name = "quantidade_usada", nullable = false)
    private Integer quantidadeUsada = 0;

    @Column(name = "valido_de", nullable = false)
    private Instant validoDe;

    @Column(name = "valido_ate", nullable = false)
    private Instant validoAte;

    @Column(nullable = false)
    private Boolean ativo = true;

    @Version
    @Column(nullable = false)
    private Long versao = 0L;

    public boolean estaVigente(Instant agora) {
        return Boolean.TRUE.equals(ativo)
                && !agora.isBefore(validoDe)
                && !agora.isAfter(validoAte)
                && (limiteUsos == null || quantidadeUsada < limiteUsos);
    }

    public BigDecimal calcularDesconto(BigDecimal subtotal) {
        if (subtotal == null || subtotal.compareTo(valorMinimoPedido) < 0) {
            return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        }
        BigDecimal bruto = tipoDesconto == TipoDesconto.PERCENTUAL
                ? subtotal.multiply(valorDesconto).divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP)
                : valorDesconto.setScale(2, RoundingMode.HALF_UP);
        return bruto.min(subtotal).max(BigDecimal.ZERO).setScale(2, RoundingMode.HALF_UP);
    }

    public String getCodigo() { return codigo; }
    public void setCodigo(String codigo) { this.codigo = codigo; }
    public String getDescricao() { return descricao; }
    public void setDescricao(String descricao) { this.descricao = descricao; }
    public TipoDesconto getTipoDesconto() { return tipoDesconto; }
    public void setTipoDesconto(TipoDesconto tipoDesconto) { this.tipoDesconto = tipoDesconto; }
    public BigDecimal getValorDesconto() { return valorDesconto; }
    public void setValorDesconto(BigDecimal valorDesconto) { this.valorDesconto = valorDesconto; }
    public BigDecimal getValorMinimoPedido() { return valorMinimoPedido; }
    public void setValorMinimoPedido(BigDecimal valorMinimoPedido) { this.valorMinimoPedido = valorMinimoPedido; }
    public Integer getLimiteUsos() { return limiteUsos; }
    public void setLimiteUsos(Integer limiteUsos) { this.limiteUsos = limiteUsos; }
    public Integer getQuantidadeUsada() { return quantidadeUsada; }
    public void setQuantidadeUsada(Integer quantidadeUsada) { this.quantidadeUsada = quantidadeUsada; }
    public Instant getValidoDe() { return validoDe; }
    public void setValidoDe(Instant validoDe) { this.validoDe = validoDe; }
    public Instant getValidoAte() { return validoAte; }
    public void setValidoAte(Instant validoAte) { this.validoAte = validoAte; }
    public Boolean getAtivo() { return ativo; }
    public void setAtivo(Boolean ativo) { this.ativo = ativo; }
    public Long getVersao() { return versao; }
    public void setVersao(Long versao) { this.versao = versao; }
}
