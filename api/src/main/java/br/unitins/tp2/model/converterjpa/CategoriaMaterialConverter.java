package br.unitins.tp2.model.converterjpa;

import br.unitins.tp2.model.CategoriaMaterial;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class CategoriaMaterialConverter implements AttributeConverter<CategoriaMaterial, Integer> {
    @Override
    public Integer convertToDatabaseColumn(CategoriaMaterial value) {
        return value == null ? null : value.getId();
    }

    @Override
    public CategoriaMaterial convertToEntityAttribute(Integer id) {
        return CategoriaMaterial.valueOf(id);
    }
}
