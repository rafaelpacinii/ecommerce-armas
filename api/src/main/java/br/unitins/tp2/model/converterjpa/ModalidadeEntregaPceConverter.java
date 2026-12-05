package br.unitins.tp2.model.converterjpa;

import br.unitins.tp2.model.ModalidadeEntregaPce;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class ModalidadeEntregaPceConverter implements AttributeConverter<ModalidadeEntregaPce, Integer> {
    @Override
    public Integer convertToDatabaseColumn(ModalidadeEntregaPce value) {
        return value == null ? null : value.getId();
    }

    @Override
    public ModalidadeEntregaPce convertToEntityAttribute(Integer id) {
        return ModalidadeEntregaPce.valueOf(id);
    }
}
