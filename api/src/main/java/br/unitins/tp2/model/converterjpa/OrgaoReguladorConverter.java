package br.unitins.tp2.model.converterjpa;

import br.unitins.tp2.model.OrgaoRegulador;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class OrgaoReguladorConverter implements AttributeConverter<OrgaoRegulador, Integer> {
    @Override
    public Integer convertToDatabaseColumn(OrgaoRegulador value) {
        return value == null ? null : value.getId();
    }

    @Override
    public OrgaoRegulador convertToEntityAttribute(Integer id) {
        return OrgaoRegulador.valueOf(id);
    }
}
