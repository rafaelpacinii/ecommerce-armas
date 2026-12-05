package br.unitins.tp2.model.converterjpa;

import br.unitins.tp2.model.PorteArma;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class PorteArmaConverter implements AttributeConverter<PorteArma, Integer> {
    @Override
    public Integer convertToDatabaseColumn(PorteArma value) {
        return value == null ? null : value.getId();
    }

    @Override
    public PorteArma convertToEntityAttribute(Integer id) {
        return PorteArma.valueOf(id);
    }
}
