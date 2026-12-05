package br.unitins.tp2.model.converterjpa;

import br.unitins.tp2.model.ModalTransportePce;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class ModalTransportePceConverter implements AttributeConverter<ModalTransportePce, Integer> {
    @Override
    public Integer convertToDatabaseColumn(ModalTransportePce value) {
        return value == null ? null : value.getId();
    }

    @Override
    public ModalTransportePce convertToEntityAttribute(Integer id) {
        return ModalTransportePce.valueOf(id);
    }
}
