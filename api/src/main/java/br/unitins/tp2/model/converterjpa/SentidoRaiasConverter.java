package br.unitins.tp2.model.converterjpa;

import br.unitins.tp2.model.SentidoRaias;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class SentidoRaiasConverter implements AttributeConverter<SentidoRaias, Integer> {
    @Override
    public Integer convertToDatabaseColumn(SentidoRaias value) {
        return value == null ? null : value.getId();
    }

    @Override
    public SentidoRaias convertToEntityAttribute(Integer id) {
        return SentidoRaias.valueOf(id);
    }
}
