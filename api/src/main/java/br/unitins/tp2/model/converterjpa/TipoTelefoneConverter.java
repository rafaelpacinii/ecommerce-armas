package br.unitins.tp2.model.converterjpa;

import br.unitins.tp2.model.TipoTelefone;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class TipoTelefoneConverter implements AttributeConverter<TipoTelefone, Integer> {
    @Override
    public Integer convertToDatabaseColumn(TipoTelefone value) {
        return value == null ? null : value.getId();
    }

    @Override
    public TipoTelefone convertToEntityAttribute(Integer id) {
        return TipoTelefone.valueOf(id);
    }
}
