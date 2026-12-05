package br.unitins.tp2.model.converterjpa;

import br.unitins.tp2.model.PerfilUsuario;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class PerfilUsuarioConverter implements AttributeConverter<PerfilUsuario, Integer> {
    @Override
    public Integer convertToDatabaseColumn(PerfilUsuario value) {
        return value == null ? null : value.getId();
    }

    @Override
    public PerfilUsuario convertToEntityAttribute(Integer id) {
        return PerfilUsuario.valueOf(id);
    }
}
