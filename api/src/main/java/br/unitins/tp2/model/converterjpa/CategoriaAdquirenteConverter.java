package br.unitins.tp2.model.converterjpa;

import br.unitins.tp2.model.CategoriaAdquirente;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class CategoriaAdquirenteConverter implements AttributeConverter<CategoriaAdquirente, Integer> {
    @Override
    public Integer convertToDatabaseColumn(CategoriaAdquirente value) {
        return value == null ? null : value.getId();
    }

    @Override
    public CategoriaAdquirente convertToEntityAttribute(Integer id) {
        return CategoriaAdquirente.valueOf(id);
    }
}
