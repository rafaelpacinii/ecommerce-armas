package br.unitins.tp2.model.converterjpa;

import br.unitins.tp2.model.TipoCredencialHabilitacao;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class TipoCredencialHabilitacaoConverter implements AttributeConverter<TipoCredencialHabilitacao, Integer> {
    @Override
    public Integer convertToDatabaseColumn(TipoCredencialHabilitacao value) {
        return value == null ? null : value.getId();
    }

    @Override
    public TipoCredencialHabilitacao convertToEntityAttribute(Integer id) {
        return TipoCredencialHabilitacao.valueOf(id);
    }
}
