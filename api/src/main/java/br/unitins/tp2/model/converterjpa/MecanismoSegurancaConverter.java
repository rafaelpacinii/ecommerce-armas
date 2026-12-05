package br.unitins.tp2.model.converterjpa;

import br.unitins.tp2.model.MecanismoSeguranca;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class MecanismoSegurancaConverter implements AttributeConverter<MecanismoSeguranca, Integer> {
    @Override
    public Integer convertToDatabaseColumn(MecanismoSeguranca value) {
        return value == null ? null : value.getId();
    }

    @Override
    public MecanismoSeguranca convertToEntityAttribute(Integer id) {
        return MecanismoSeguranca.valueOf(id);
    }
}
