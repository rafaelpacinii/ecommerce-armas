package br.unitins.tp2.model.converterjpa;

import br.unitins.tp2.model.EspecieArma;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class EspecieArmaConverter implements AttributeConverter<EspecieArma, Integer> {
    @Override
    public Integer convertToDatabaseColumn(EspecieArma value) {
        return value == null ? null : value.getId();
    }

    @Override
    public EspecieArma convertToEntityAttribute(Integer id) {
        return EspecieArma.valueOf(id);
    }
}
