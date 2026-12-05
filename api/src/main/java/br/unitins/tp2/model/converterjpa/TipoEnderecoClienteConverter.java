package br.unitins.tp2.model.converterjpa;

import br.unitins.tp2.model.TipoEnderecoCliente;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class TipoEnderecoClienteConverter implements AttributeConverter<TipoEnderecoCliente, Integer> {
    @Override
    public Integer convertToDatabaseColumn(TipoEnderecoCliente value) {
        return value == null ? null : value.getId();
    }

    @Override
    public TipoEnderecoCliente convertToEntityAttribute(Integer id) {
        return TipoEnderecoCliente.valueOf(id);
    }
}
