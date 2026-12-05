package br.unitins.tp2.model.converterjpa;

import br.unitins.tp2.model.Regiao;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class RegiaoConverter implements AttributeConverter<Regiao, Integer> {
    @Override
    public Integer convertToDatabaseColumn(Regiao value) {
        return value == null ? null : value.getId();
    }

    @Override
    public Regiao convertToEntityAttribute(Integer id) {
        return Regiao.valueOf(id);
    }
}
