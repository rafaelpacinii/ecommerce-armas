package br.unitins.tp2.model.converterjpa;

import br.unitins.tp2.model.StatusExemplarArma;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class StatusExemplarArmaConverter implements AttributeConverter<StatusExemplarArma, Integer> {
    @Override
    public Integer convertToDatabaseColumn(StatusExemplarArma value) {
        return value == null ? null : value.getId();
    }

    @Override
    public StatusExemplarArma convertToEntityAttribute(Integer id) {
        return StatusExemplarArma.valueOf(id);
    }
}
