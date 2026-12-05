package br.unitins.tp2.model.converterjpa;

import br.unitins.tp2.model.TipoIgnicao;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class TipoIgnicaoConverter implements AttributeConverter<TipoIgnicao, Integer> {
    @Override
    public Integer convertToDatabaseColumn(TipoIgnicao value) {
        return value == null ? null : value.getId();
    }

    @Override
    public TipoIgnicao convertToEntityAttribute(Integer id) {
        return TipoIgnicao.valueOf(id);
    }
}
