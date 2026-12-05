package br.unitins.tp2.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.persistence.Version;

@Entity
@Table(name = "material_construcao")
public class MaterialConstrucao extends DefaultEntity {
    @Column(nullable = false, unique = true, length = 100)
    private String nome;

    @Column(name = "categoria_material", nullable = false)
    private CategoriaMaterial categoriaMaterial;

    @Column(name = "resistencia_corrosao_alta", nullable = false)
    private Boolean resistenciaCorrosaoAlta = false;

    @Column(length = 400)
    private String descricao;

    @Column(nullable = false)
    private Boolean ativo = true;

    @Version
    @Column(nullable = false)
    private Long versao = 0L;

    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }
    public CategoriaMaterial getCategoriaMaterial() { return categoriaMaterial; }
    public void setCategoriaMaterial(CategoriaMaterial categoriaMaterial) { this.categoriaMaterial = categoriaMaterial; }
    public Boolean getResistenciaCorrosaoAlta() { return resistenciaCorrosaoAlta; }
    public void setResistenciaCorrosaoAlta(Boolean resistenciaCorrosaoAlta) { this.resistenciaCorrosaoAlta = resistenciaCorrosaoAlta; }
    public String getDescricao() { return descricao; }
    public void setDescricao(String descricao) { this.descricao = descricao; }
    public Boolean getAtivo() { return ativo; }
    public void setAtivo(Boolean ativo) { this.ativo = ativo; }
    public Long getVersao() { return versao; }
    public void setVersao(Long versao) { this.versao = versao; }
}
