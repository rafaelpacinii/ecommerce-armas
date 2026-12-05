package br.unitins.tp2.model.converterjpa;

import br.unitins.tp2.model.StatusProcessamentoWebhook;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class StatusProcessamentoWebhookConverter implements AttributeConverter<StatusProcessamentoWebhook, Integer> {
    @Override
    public Integer convertToDatabaseColumn(StatusProcessamentoWebhook value) {
        return value == null ? null : value.getId();
    }

    @Override
    public StatusProcessamentoWebhook convertToEntityAttribute(Integer id) {
        return StatusProcessamentoWebhook.valueOf(id);
    }
}
