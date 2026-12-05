package br.unitins.tp2.model.converterjpa;

import br.unitins.tp2.model.ClassificacaoLegalPce;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class ClassificacaoLegalPceConverter implements AttributeConverter<ClassificacaoLegalPce, Integer> {
    @Override
    public Integer convertToDatabaseColumn(ClassificacaoLegalPce value) {
        return value == null ? null : value.getId();
    }

    @Override
    public ClassificacaoLegalPce convertToEntityAttribute(Integer id) {
        return ClassificacaoLegalPce.valueOf(id);
    }
}
