package br.unitins.tp2.model.converterjpa;

import br.unitins.tp2.model.ProvedorPagamento;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class ProvedorPagamentoConverter implements AttributeConverter<ProvedorPagamento, Integer> {
    @Override
    public Integer convertToDatabaseColumn(ProvedorPagamento value) {
        return value == null ? null : value.getId();
    }

    @Override
    public ProvedorPagamento convertToEntityAttribute(Integer id) {
        return ProvedorPagamento.valueOf(id);
    }
}
