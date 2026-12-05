package br.unitins.tp2.model.converterjpa;

import br.unitins.tp2.model.FaseConformidadeLegal;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class FaseConformidadeLegalConverter implements AttributeConverter<FaseConformidadeLegal, Integer> {
    @Override
    public Integer convertToDatabaseColumn(FaseConformidadeLegal value) {
        return value == null ? null : value.getId();
    }

    @Override
    public FaseConformidadeLegal convertToEntityAttribute(Integer id) {
        return FaseConformidadeLegal.valueOf(id);
    }
}
