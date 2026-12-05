package br.unitins.tp2.model.converterjpa;

import br.unitins.tp2.model.TipoDesconto;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class TipoDescontoConverter implements AttributeConverter<TipoDesconto, Integer> {
    @Override
    public Integer convertToDatabaseColumn(TipoDesconto value) {
        return value == null ? null : value.getId();
    }

    @Override
    public TipoDesconto convertToEntityAttribute(Integer id) {
        return TipoDesconto.valueOf(id);
    }
}
