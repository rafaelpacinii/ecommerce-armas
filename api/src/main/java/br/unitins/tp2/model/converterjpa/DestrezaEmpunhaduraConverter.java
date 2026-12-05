package br.unitins.tp2.model.converterjpa;

import br.unitins.tp2.model.DestrezaEmpunhadura;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class DestrezaEmpunhaduraConverter implements AttributeConverter<DestrezaEmpunhadura, Integer> {
    @Override
    public Integer convertToDatabaseColumn(DestrezaEmpunhadura value) {
        return value == null ? null : value.getId();
    }

    @Override
    public DestrezaEmpunhadura convertToEntityAttribute(Integer id) {
        return DestrezaEmpunhadura.valueOf(id);
    }
}
