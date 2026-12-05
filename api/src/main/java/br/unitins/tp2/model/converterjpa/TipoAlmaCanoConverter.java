package br.unitins.tp2.model.converterjpa;

import br.unitins.tp2.model.TipoAlmaCano;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class TipoAlmaCanoConverter implements AttributeConverter<TipoAlmaCano, Integer> {
    @Override
    public Integer convertToDatabaseColumn(TipoAlmaCano value) {
        return value == null ? null : value.getId();
    }

    @Override
    public TipoAlmaCano convertToEntityAttribute(Integer id) {
        return TipoAlmaCano.valueOf(id);
    }
}
