package br.unitins.tp2.model.converterjpa;

import br.unitins.tp2.model.PermissaoAdministrativa;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class PermissaoAdministrativaConverter implements AttributeConverter<PermissaoAdministrativa, Integer> {
    @Override
    public Integer convertToDatabaseColumn(PermissaoAdministrativa value) {
        return value == null ? null : value.getId();
    }

    @Override
    public PermissaoAdministrativa convertToEntityAttribute(Integer id) {
        return PermissaoAdministrativa.valueOf(id);
    }
}
