package br.unitins.tp2;

import static org.junit.jupiter.api.Assertions.*;

import java.time.LocalDate;
import java.util.Set;
import br.unitins.tp2.exception.ConflitoNegocioException;
import br.unitins.tp2.exception.ValidationException;
import br.unitins.tp2.model.*;
import br.unitins.tp2.validation.ValidadorFormatoSinarmSigma;
import org.junit.jupiter.api.Test;

class ValidadorFormatoSinarmSigmaTest {

    private final ValidadorFormatoSinarmSigma validador = new ValidadorFormatoSinarmSigma();

    @Test
    void validaCpfCnpjEChaveNfeMod11() {
        assertEquals("52998224725", validador.normalizarEValidarCpf("529.982.247-25"));
        assertThrows(ValidationException.class, () -> validador.normalizarEValidarCpf("111.111.111-11"));
        assertThrows(ValidationException.class, () -> validador.normalizarEValidarCpf("529.982.247-00"));

        assertEquals("92781335000102", validador.normalizarEValidarCnpj("92.781.335/0001-02"));
        assertThrows(ValidationException.class, () -> validador.normalizarEValidarCnpj("92.781.335/0001-99"));

        // Build valid 44-digit NF-e key dynamically and verify Mod-11 check digit
        String base43 = "1726129278133500010255001000000123100000123";
        int peso = 2, soma = 0;
        for (int i = 42; i >= 0; i--) {
            soma += (base43.charAt(i) - '0') * peso;
            peso = (peso == 9) ? 2 : peso + 1;
        }
        int mod = soma % 11;
        int dv = (mod == 0 || mod == 1) ? 0 : (11 - mod);
        String chaveValida = base43 + dv;
        assertEquals(chaveValida, validador.normalizarEValidarChaveNfe(chaveValida));
        assertThrows(ValidationException.class, () -> validador.normalizarEValidarChaveNfe(base43 + ((dv + 1) % 10)));
    }

    @Test
    void rejectsAlphabeticNoiseBeforeNormalizingDocuments() {
        assertThrows(ValidationException.class, () -> validador.normalizarEValidarCpf("CPF 52998224725"));
        assertThrows(ValidationException.class, () -> validador.normalizarEValidarCpf("529982247255"));
        assertThrows(ValidationException.class, () -> validador.normalizarEValidarCnpj("92A.781.335/0001-02"));
        assertEquals("77001090", validador.normalizarEValidarCep("77001-090"));
        assertThrows(ValidationException.class, () -> validador.normalizarEValidarCep("CEP 77001-090"));
    }

    @Test
    void validaDocumentosSinarmCrafEGuiaDeTrafego() {
        LocalDate hoje = LocalDate.of(2026, 12, 5);
        DocumentoConformidade aut = new DocumentoConformidade();
        aut.setTipoDocumento(TipoDocumentoLegal.AUTORIZACAO_AQUISICAO);
        aut.setNumeroDocumento("sinarm-2026-901234");
        aut.setDataEmissao(hoje.minusDays(5));
        aut.setDataValidade(hoje.plusDays(90));
        assertDoesNotThrow(() -> validador.validarFormatoEVigencia(aut, hoje));
        assertEquals("SINARM-2026-901234", aut.getNumeroDocumento());

        aut.setDataValidade(hoje.minusDays(1));
        assertThrows(ValidationException.class, () -> validador.validarFormatoEVigencia(aut, hoje));

        assertEquals("GT-PF-2026-123456",
                validador.validarFormatoGuiaTrafego("gt-pf-2026-123456", hoje, hoje.plusDays(15), hoje));
        assertThrows(ValidationException.class,
                () -> validador.validarFormatoGuiaTrafego("INVALIDA-123", hoje, hoje.plusDays(10), hoje));
    }

    @Test
    void aplicaRegraIdadeMinima25AnosCivilEPermiteRestritoApenasParaPerfisHabilitados() {
        LocalDate hoje = LocalDate.of(2026, 12, 5);

        Arma permitida = new Arma();
        permitida.setNome("Taurus G3c .380");
        permitida.setClassificacaoLegal(ClassificacaoLegalPce.USO_PERMITIDO);

        Arma restrita = new Arma();
        restrita.setNome("Glock G19 9x19mm");
        restrita.setClassificacaoLegal(ClassificacaoLegalPce.USO_RESTRITO);
        restrita.setPerfisHabilitados(Set.of(
                CategoriaAdquirente.AGENTE_SEGURANCA_PUBLICA,
                CategoriaAdquirente.CAC_ATIRADOR_NIVEL_3));

        Cliente jovemCivil = new Cliente();
        jovemCivil.setDataNascimento(hoje.minusYears(24));
        jovemCivil.setCategoriaAdquirente(CategoriaAdquirente.CIDADAO_POSSE_SINARM);
        assertThrows(ValidationException.class, () -> validador.validarElegibilidadeCompraArma(jovemCivil, permitida, hoje));

        Cliente cidadao26 = new Cliente();
        cidadao26.setDataNascimento(hoje.minusYears(26));
        cidadao26.setCategoriaAdquirente(CategoriaAdquirente.CIDADAO_POSSE_SINARM);
        assertDoesNotThrow(() -> validador.validarElegibilidadeCompraArma(cidadao26, permitida, hoje));
        assertThrows(ConflitoNegocioException.class, () -> validador.validarElegibilidadeCompraArma(cidadao26, restrita, hoje));

        Cliente policial22 = new Cliente();
        policial22.setDataNascimento(hoje.minusYears(22));
        policial22.setCategoriaAdquirente(CategoriaAdquirente.AGENTE_SEGURANCA_PUBLICA);
        assertThrows(ConflitoNegocioException.class, () -> validador.validarElegibilidadeCompraArma(policial22, restrita, hoje));
        CredencialHabilitacao cred = new CredencialHabilitacao();
        cred.setStatusValidacao(StatusValidacaoDocumento.APROVADO);
        cred.setTipoCredencial(TipoCredencialHabilitacao.FUNCIONAL_POLICIAL);
        cred.setDataEmissao(hoje);
        cred.setDataValidade(hoje.plusDays(1));
        policial22.getCredenciais().add(cred);
        assertDoesNotThrow(() -> validador.validarElegibilidadeCompraArma(policial22, restrita, hoje));
    }
}
