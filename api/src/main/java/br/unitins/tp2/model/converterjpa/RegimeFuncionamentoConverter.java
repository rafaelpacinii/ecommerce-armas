package br.unitins.tp2.model.converterjpa;

import br.unitins.tp2.model.RegimeFuncionamento;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class RegimeFuncionamentoConverter implements AttributeConverter<RegimeFuncionamento, Integer> {
    @Override
    public Integer convertToDatabaseColumn(RegimeFuncionamento value) {
        return value == null ? null : value.getId();
    }

    @Override
    public RegimeFuncionamento convertToEntityAttribute(Integer id) {
        return RegimeFuncionamento.valueOf(id);
    }
}
