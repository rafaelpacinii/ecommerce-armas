package br.unitins.tp2.validation;

import java.time.LocalDate;
import br.unitins.tp2.model.Arma;
import br.unitins.tp2.model.Cliente;
import br.unitins.tp2.model.DocumentoConformidade;

public interface ValidadorDocumentoLegal {
    String normalizarEValidarCpf(String cpf);
    String normalizarEValidarCnpj(String cnpj);
    String normalizarEValidarCep(String cep);
    String normalizarEValidarChaveNfe(String chave);
    String validarFormatoCredencialCrOuFuncional(String numero);
    void validarFormatoEVigencia(DocumentoConformidade doc, LocalDate hoje);
    String validarFormatoGuiaTrafego(String numeroGuia, LocalDate validaDe, LocalDate validaAte, LocalDate hoje);
    void validarElegibilidadeCompraArma(Cliente cliente, Arma arma, LocalDate hoje);
}
