package br.unitins.tp2.model.converterjpa;

import br.unitins.tp2.model.TipoMira;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class TipoMiraConverter implements AttributeConverter<TipoMira, Integer> {
    @Override
    public Integer convertToDatabaseColumn(TipoMira value) {
        return value == null ? null : value.getId();
    }

    @Override
    public TipoMira convertToEntityAttribute(Integer id) {
        return TipoMira.valueOf(id);
    }
}
