package br.unitins.tp2.model.converterjpa;

import br.unitins.tp2.model.StatusValidacaoDocumento;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class StatusValidacaoDocumentoConverter implements AttributeConverter<StatusValidacaoDocumento, Integer> {
    @Override
    public Integer convertToDatabaseColumn(StatusValidacaoDocumento value) {
        return value == null ? null : value.getId();
    }

    @Override
    public StatusValidacaoDocumento convertToEntityAttribute(Integer id) {
        return StatusValidacaoDocumento.valueOf(id);
    }
}
