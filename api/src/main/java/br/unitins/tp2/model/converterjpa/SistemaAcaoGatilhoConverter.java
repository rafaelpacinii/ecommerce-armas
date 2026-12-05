package br.unitins.tp2.model.converterjpa;

import br.unitins.tp2.model.SistemaAcaoGatilho;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class SistemaAcaoGatilhoConverter implements AttributeConverter<SistemaAcaoGatilho, Integer> {
    @Override
    public Integer convertToDatabaseColumn(SistemaAcaoGatilho value) {
        return value == null ? null : value.getId();
    }

    @Override
    public SistemaAcaoGatilho convertToEntityAttribute(Integer id) {
        return SistemaAcaoGatilho.valueOf(id);
    }
}
