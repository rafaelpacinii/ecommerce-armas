package br.unitins.tp2.model.converterjpa;

import br.unitins.tp2.model.TipoUnidadeRetirada;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class TipoUnidadeRetiradaConverter implements AttributeConverter<TipoUnidadeRetirada, Integer> {
    @Override
    public Integer convertToDatabaseColumn(TipoUnidadeRetirada value) {
        return value == null ? null : value.getId();
    }

    @Override
    public TipoUnidadeRetirada convertToEntityAttribute(Integer id) {
        return TipoUnidadeRetirada.valueOf(id);
    }
}
