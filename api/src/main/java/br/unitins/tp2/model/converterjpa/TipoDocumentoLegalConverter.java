package br.unitins.tp2.model.converterjpa;

import br.unitins.tp2.model.TipoDocumentoLegal;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class TipoDocumentoLegalConverter implements AttributeConverter<TipoDocumentoLegal, Integer> {
    @Override
    public Integer convertToDatabaseColumn(TipoDocumentoLegal value) {
        return value == null ? null : value.getId();
    }

    @Override
    public TipoDocumentoLegal convertToEntityAttribute(Integer id) {
        return TipoDocumentoLegal.valueOf(id);
    }
}
