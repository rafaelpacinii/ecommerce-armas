package br.unitins.tp2.model.converterjpa;

import br.unitins.tp2.model.TipoAlimentacao;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class TipoAlimentacaoConverter implements AttributeConverter<TipoAlimentacao, Integer> {
    @Override
    public Integer convertToDatabaseColumn(TipoAlimentacao value) {
        return value == null ? null : value.getId();
    }

    @Override
    public TipoAlimentacao convertToEntityAttribute(Integer id) {
        return TipoAlimentacao.valueOf(id);
    }
}
