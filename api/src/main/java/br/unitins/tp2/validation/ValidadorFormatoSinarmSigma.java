package br.unitins.tp2.validation;

import java.time.LocalDate;
import java.time.Period;
import java.util.Locale;
import java.util.regex.Pattern;
import br.unitins.tp2.exception.ConflitoNegocioException;
import br.unitins.tp2.exception.ValidationException;
import br.unitins.tp2.model.Arma;
import br.unitins.tp2.model.CategoriaAdquirente;
import br.unitins.tp2.model.ClassificacaoLegalPce;
import br.unitins.tp2.model.Cliente;
import br.unitins.tp2.model.DocumentoConformidade;
import br.unitins.tp2.model.TipoDocumentoLegal;
import br.unitins.tp2.model.StatusValidacaoDocumento;
import br.unitins.tp2.model.TipoCredencialHabilitacao;
import jakarta.enterprise.context.ApplicationScoped;

@ApplicationScoped
public class ValidadorFormatoSinarmSigma implements ValidadorDocumentoLegal {
    private static final Pattern CR_FUNCIONAL_RE = Pattern.compile("^(RM[0-9]{1,2}-|PF-|CAC-|SIGMA-|FA-)?[A-Z0-9]{5,20}(-[0-9]{1,4})?$");
    private static final Pattern AUTORIZACAO_RE = Pattern.compile("^(SINARM|SCAC|SIGMA)-[0-9]{4}-[0-9]{6,10}$");
    private static final Pattern CRAF_RE = Pattern.compile("^(CRAF-)?[0-9]{8,14}$");
    private static final Pattern GT_RE = Pattern.compile("^GT-(PF|CAC|EB)-[0-9]{4}-[0-9]{6,10}$");

    @Override
    public String normalizarEValidarCpf(String cpf) {
        if (cpf == null) {
            throw new ValidationException("cpf", "O CPF é obrigatório.");
        }
        String valor = cpf.strip();
        if (!valor.matches("[0-9]{11}|[0-9]{3}\\.[0-9]{3}\\.[0-9]{3}-[0-9]{2}")) {
            throw new ValidationException("cpf", "Use 11 dígitos ou o formato 000.000.000-00.");
        }
        String digitos = valor.replaceAll("[^0-9]", "");
        if (digitos.length() != 11 || digitos.chars().distinct().count() == 1) {
            throw new ValidationException("cpf", "Formato de CPF inválido (deve conter 11 dígitos válidos).");
        }
        int d1 = calcularDigitoCpf(digitos, 9, 10);
        int d2 = calcularDigitoCpf(digitos, 10, 11);
        if (d1 != (digitos.charAt(9) - '0') || d2 != (digitos.charAt(10) - '0')) {
            throw new ValidationException("cpf", "Os dígitos verificadores do CPF são inválidos.");
        }
        return digitos;
    }

    private int calcularDigitoCpf(String s, int len, int pesoInicial) {
        int soma = 0;
        for (int i = 0; i < len; i++) {
            soma += (s.charAt(i) - '0') * (pesoInicial - i);
        }
        int resto = 11 - (soma % 11);
        return resto >= 10 ? 0 : resto;
    }

    @Override
    public String normalizarEValidarCnpj(String cnpj) {
        if (cnpj == null) {
            throw new ValidationException("cnpj", "O CNPJ é obrigatório.");
        }
        String valor = cnpj.strip();
        if (!valor.matches("[0-9]{14}|[0-9]{2}\\.[0-9]{3}\\.[0-9]{3}/[0-9]{4}-[0-9]{2}")) {
            throw new ValidationException("cnpj", "Use 14 dígitos ou o formato 00.000.000/0000-00.");
        }
        String d = valor.replaceAll("[^0-9]", "");
        if (d.length() != 14 || d.chars().distinct().count() == 1) {
            throw new ValidationException("cnpj", "Formato de CNPJ inválido (14 dígitos exigidos).");
        }
        int[] p1 = {5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2};
        int[] p2 = {6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2};
        if (calcularMod11Pesos(d, p1) != (d.charAt(12) - '0')
                || calcularMod11Pesos(d, p2) != (d.charAt(13) - '0')) {
            throw new ValidationException("cnpj", "Os dígitos verificadores do CNPJ são inválidos.");
        }
        return d;
    }

    private int calcularMod11Pesos(String s, int[] pesos) {
        int soma = 0;
        for (int i = 0; i < pesos.length; i++) {
            soma += (s.charAt(i) - '0') * pesos[i];
        }
        int r = soma % 11;
        return r < 2 ? 0 : 11 - r;
    }

    @Override
    public String normalizarEValidarCep(String cep) {
        if (cep == null) {
            throw new ValidationException("cep", "O CEP é obrigatório.");
        }
        String valor = cep.strip();
        if (!valor.matches("[0-9]{5}-?[0-9]{3}")) {
            throw new ValidationException("cep", "Use 8 dígitos ou o formato 00000-000.");
        }
        String d = valor.replaceAll("[^0-9]", "");
        if (d.length() != 8 || d.equals("00000000")) {
            throw new ValidationException("cep", "Formato de CEP inválido (8 dígitos numéricos).");
        }
        return d;
    }

    @Override
    public String normalizarEValidarChaveNfe(String chave) {
        if (chave == null) {
            throw new ValidationException("chaveAcessoNfe", "A chave de acesso da NF-e é obrigatória.");
        }
        String valor = chave.strip();
        if (!valor.matches("[0-9]{44}")) {
            throw new ValidationException("chaveAcessoNfe", "A chave NF-e deve possuir exatamente 44 dígitos numéricos.");
        }
        String d = valor.replaceAll("[^0-9]", "");
        if (d.length() != 44) {
            throw new ValidationException("chaveAcessoNfe", "A chave NF-e deve possuir exatamente 44 dígitos numéricos.");
        }
        int peso = 2;
        int soma = 0;
        for (int i = 42; i >= 0; i--) {
            soma += (d.charAt(i) - '0') * peso;
            peso = (peso == 9) ? 2 : peso + 1;
        }
        int mod = soma % 11;
        int dvEsperado = (mod == 0 || mod == 1) ? 0 : (11 - mod);
        if ((d.charAt(43) - '0') != dvEsperado) {
            throw new ValidationException("chaveAcessoNfe", "Dígito verificador (Módulo 11) da chave NF-e inválido.");
        }
        return d;
    }

    @Override
    public String validarFormatoCredencialCrOuFuncional(String numero) {
        if (numero == null || numero.isBlank()) {
            throw new ValidationException("numeroCredencial", "O número da credencial/CR é obrigatório.");
        }
        String norm = numero.strip().toUpperCase(Locale.ROOT);
        if (!CR_FUNCIONAL_RE.matcher(norm).matches()) {
            throw new ValidationException("numeroCredencial",
                    "Formato inválido para CR/Funcional (ex.: RM11-450192, CAC-123456 ou PF-88901).");
        }
        return norm;
    }

    @Override
    public void validarFormatoEVigencia(DocumentoConformidade doc, LocalDate hoje) {
        if (doc == null || doc.getTipoDocumento() == null) {
            throw new ValidationException("tipoDocumento", "Tipo de documento legal obrigatório.");
        }
        String num = doc.getNumeroDocumento() == null ? "" : doc.getNumeroDocumento().strip().toUpperCase(Locale.ROOT);
        if (num.isEmpty()) {
            throw new ValidationException("numeroDocumento", "Número do documento é obrigatório.");
        }
        doc.setNumeroDocumento(num);

        if (doc.getDataEmissao() == null || doc.getDataEmissao().isAfter(hoje)) {
            throw new ValidationException("dataEmissao", "Data de emissão inválida ou futura.");
        }
        if (doc.getDataValidade() == null && switch (doc.getTipoDocumento()) {
            case AUTORIZACAO_AQUISICAO, CERTIFICADO_REGISTRO_CRAF, GUIA_TRAFEGO_TRANSITO -> true;
            default -> false;
        }) {
            throw new ValidationException("dataValidade", "Informe a validade do documento.");
        }
        if (doc.getDataValidade() != null && doc.getDataValidade().isBefore(hoje)) {
            throw new ValidationException("dataValidade", "O documento informado encontra-se vencido.");
        }

        TipoDocumentoLegal tipo = doc.getTipoDocumento();
        if (tipo == TipoDocumentoLegal.AUTORIZACAO_AQUISICAO && !AUTORIZACAO_RE.matcher(num).matches()) {
            throw new ValidationException("numeroDocumento",
                    "Autorização de Aquisição deve seguir o padrão SINARM-AAAA-NNNNNN, SCAC-AAAA-NNNNNN ou SIGMA-AAAA-NNNNNN.");
        }
        if (tipo == TipoDocumentoLegal.CERTIFICADO_REGISTRO_CRAF && !CRAF_RE.matcher(num).matches()) {
            throw new ValidationException("numeroDocumento",
                    "Número de CRAF deve seguir o padrão CRAF-NNNNNNNN (8 a 14 dígitos).");
        }
        if (tipo == TipoDocumentoLegal.GUIA_TRAFEGO_TRANSITO && !GT_RE.matcher(num).matches()) {
            throw new ValidationException("numeroDocumento",
                    "Guia de Tráfego deve seguir o padrão GT-PF-AAAA-NNNNNN, GT-CAC-AAAA-NNNNNN ou GT-EB-AAAA-NNNNNN.");
        }
        if (tipo == TipoDocumentoLegal.CREDENCIAL_CR_OU_FUNCIONAL && !CR_FUNCIONAL_RE.matcher(num).matches()) {
            throw new ValidationException("numeroDocumento", "Formato de CR ou Funcional inválido.");
        }
    }

    @Override
    public String validarFormatoGuiaTrafego(String numeroGuia, LocalDate validaDe, LocalDate validaAte, LocalDate hoje) {
        if (numeroGuia == null || numeroGuia.isBlank()) {
            throw new ValidationException("numeroGuia", "Número da Guia de Tráfego é obrigatório.");
        }
        String norm = numeroGuia.strip().toUpperCase(Locale.ROOT);
        if (!GT_RE.matcher(norm).matches()) {
            throw new ValidationException("numeroGuia",
                    "Formato de Guia de Tráfego inválido (use GT-PF-AAAA-NNNNNN, GT-CAC-AAAA-NNNNNN ou GT-EB-AAAA-NNNNNN).");
        }
        if (validaDe == null || validaAte == null || validaAte.isBefore(validaDe)) {
            throw new ValidationException("validaAte", "Período de validade da Guia de Tráfego inválido.");
        }
        if (validaAte.isBefore(hoje)) {
            throw new ValidationException("validaAte", "A Guia de Tráfego informada já expirou.");
        }
        return norm;
    }

    @Override
    public void validarElegibilidadeCompraArma(Cliente cliente, Arma arma, LocalDate hoje) {
        if (cliente == null) {
            throw new ValidationException("cliente", "Perfil de cliente obrigatório.");
        }
        if (!cliente.possuiIdadeMinimaLegal(hoje)) {
            int anos = cliente.getDataNascimento() == null ? 0 : Period.between(cliente.getDataNascimento(), hoje).getYears();
            throw new ValidationException("dataNascimento",
                    "Idade insuficiente (" + anos + " anos) para aquisição legal de arma de fogo conforme art. 28 da Lei 10.826/2003 (mínimo 25 anos para civis/CACs).");
        }
        CategoriaAdquirente perfil = cliente.getCategoriaAdquirente();
        if (perfil != CategoriaAdquirente.CIDADAO_POSSE_SINARM) {
            boolean revisada = cliente.getCredenciais().stream().anyMatch(c ->
                    c.getStatusValidacao() == StatusValidacaoDocumento.APROVADO
                    && c.getDataEmissao() != null && !c.getDataEmissao().isAfter(hoje)
                    && c.getDataValidade() != null && !c.getDataValidade().isBefore(hoje)
                    && switch (perfil) {
                        case AGENTE_SEGURANCA_PUBLICA -> c.getTipoCredencial() == TipoCredencialHabilitacao.FUNCIONAL_POLICIAL;
                        case MILITAR_FORCAS_ARMADAS -> c.getTipoCredencial() == TipoCredencialHabilitacao.IDENTIDADE_MILITAR;
                        default -> c.getTipoCredencial() == TipoCredencialHabilitacao.CR_SINARM_CAC
                                || c.getTipoCredencial() == TipoCredencialHabilitacao.CR_EXERCITO_SIGMA;
                    });
            if (!revisada) throw new ConflitoNegocioException("A credencial aguarda conferência de formato e validade.");
        }
        if (arma.getClassificacaoLegal() == ClassificacaoLegalPce.USO_RESTRITO) {
            boolean permitidoRestrito = arma.getPerfisHabilitados().isEmpty()
                    ? (perfil == CategoriaAdquirente.CAC_ATIRADOR_NIVEL_3
                       || perfil == CategoriaAdquirente.CAC_CACADOR
                       || perfil == CategoriaAdquirente.AGENTE_SEGURANCA_PUBLICA
                       || perfil == CategoriaAdquirente.MILITAR_FORCAS_ARMADAS)
                    : arma.getPerfisHabilitados().contains(perfil);
            if (!permitidoRestrito) {
                throw new ConflitoNegocioException(
                        "A arma '" + arma.getNome() + "' é classificada como USO RESTRITO (Decreto 11.615/2023) e não pode ser adquirida pelo perfil '" + perfil.getLabel() + "'.");
            }
        }
    }
}
