package br.unitins.tp2.model.converterjpa;

import br.unitins.tp2.model.TipoGuiaTransito;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class TipoGuiaTransitoConverter implements AttributeConverter<TipoGuiaTransito, Integer> {
    @Override
    public Integer convertToDatabaseColumn(TipoGuiaTransito value) {
        return value == null ? null : value.getId();
    }

    @Override
    public TipoGuiaTransito convertToEntityAttribute(Integer id) {
        return TipoGuiaTransito.valueOf(id);
    }
}
