package br.unitins.tp2.model.converterjpa;

import br.unitins.tp2.model.StatusContaUsuario;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class StatusContaUsuarioConverter implements AttributeConverter<StatusContaUsuario, Integer> {
    @Override
    public Integer convertToDatabaseColumn(StatusContaUsuario value) {
        return value == null ? null : value.getId();
    }

    @Override
    public StatusContaUsuario convertToEntityAttribute(Integer id) {
        return StatusContaUsuario.valueOf(id);
    }
}
