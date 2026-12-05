package br.unitins.tp2.model.converterjpa;

import br.unitins.tp2.model.CargoAdministrativo;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class CargoAdministrativoConverter implements AttributeConverter<CargoAdministrativo, Integer> {
    @Override
    public Integer convertToDatabaseColumn(CargoAdministrativo value) {
        return value == null ? null : value.getId();
    }

    @Override
    public CargoAdministrativo convertToEntityAttribute(Integer id) {
        return CargoAdministrativo.valueOf(id);
    }
}
