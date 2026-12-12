package br.unitins.tp2.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import jakarta.validation.Valid;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public final class OperacoesDTOs {
        private OperacoesDTOs() {
        }

        public record EstadoResponseDTO(Long id, String nome, String sigla, EnumItemDTO regiao) {
        }

        public record MunicipioResponseDTO(Long id, String nome, String codigoIbge, String uf) {
        }

        public record CepConsultaResponseDTO(
                        String cep,
                        boolean encontrado,
                        boolean servicoDisponivel,
                        boolean preenchimentoManualPermitido,
                        String logradouro,
                        String complemento,
                        String bairro,
                        String municipioNome,
                        String uf,
                        String codigoIbge,
                        Long municipioId,
                        String mensagem) {
        }

        public record PagamentoConfigResponseDTO(
                        boolean stripeConfigurado,
                        boolean simuladorHabilitado,
                        String stripePublishableKey) {
        }

        public record CupomDTO(
                        @NotBlank @Size(max = 40) String codigo,
                        @Size(max = 300) String descricao,
                        @NotNull Integer tipoDescontoId,
                        @NotNull @Positive BigDecimal valorDesconto,
                        @NotNull @jakarta.validation.constraints.PositiveOrZero BigDecimal valorMinimoPedido,
                        @Positive Integer limiteUsos,
                        @NotNull Instant validoDe,
                        @NotNull Instant validoAte,
                        @NotNull Boolean ativo,
                        Long versao) {
        }

        public record CupomResponseDTO(
                        Long id,
                        String codigo,
                        String descricao,
                        EnumItemDTO tipoDesconto,
                        BigDecimal valorDesconto,
                        BigDecimal valorMinimoPedido,
                        Integer limiteUsos,
                        Integer quantidadeUsada,
                        Instant validoDe,
                        Instant validoAte,
                        boolean vigenteAgora,
                        Boolean ativo,
                        Long versao) {
        }

        public record ValidarCredencialAdminDTO(@NotNull Integer statusValidacaoId) {
        }

        public record PedidoUrgenteResumoDTO(
                        Long id,
                        String codigoPedido,
                        String clienteNome,
                        EnumItemDTO status,
                        BigDecimal total,
                        Instant prazoLimite48h,
                        boolean sla48hCritico,
                        Instant criadoEm) {
        }

        public record AdminDashboardResumoResponseDTO(
                        long totalPedidos,
                        long pedidosAguardandoPagamento,
                        long pedidosEmCompliance,
                        long pedidosAguardandoCrafGt,
                        long pedidosSla48hCritico,
                        long pedidosEntregues,
                        BigDecimal receitaConfirmada,
                        long armasAtivas,
                        long exemplaresDisponiveisCofre,
                        long clientesCadastrados,
                        long credenciaisAguardandoAnalise,
                        List<PedidoUrgenteResumoDTO> filaPrioritaria) {
        }

        public record TelefoneDTO(@NotBlank @Pattern(regexp = "[0-9]{2}|\\([0-9]{2}\\)") String ddd,
                        @NotBlank @Pattern(regexp = "[0-9]{4,5}-?[0-9]{4}") String numero,
                        @NotNull Integer tipoTelefoneId, @NotNull Boolean principal) {
        }

        public record TelefoneResponseDTO(Long id, String ddd, String numero,
                        EnumItemDTO tipoTelefone, Boolean principal) {
        }

        public record ContatosClienteDTO(@jakarta.validation.constraints.Size(max = 120) String ocupacaoLicita,
                        @NotNull List<@NotNull @Valid TelefoneDTO> telefones, @NotNull Long versao) {
        }

        public record ClienteResumoDTO(Long id, String nomeCompleto, Boolean ativo, Long versao) {
        }

        public record AtualizarAtivoDTO(@NotNull Boolean ativo,
                        @NotNull @jakarta.validation.constraints.PositiveOrZero Long versao) {
        }

        public record ClientePerfilDTO(
                        @NotBlank String nomeCompleto, String rgNumero, String rgOrgaoExpedidor,
                        String rgUfSigla, @NotNull LocalDate dataNascimento, String nomeMae,
                        String ocupacaoLicita, @NotNull Integer categoriaAdquirenteId,
                        List<@NotNull @Valid TelefoneDTO> telefones, Long versao) {
        }

        public record CredencialDTO(
                        @NotNull Integer tipoCredencialId, @NotBlank String numeroCredencial,
                        @NotNull Integer orgaoEmissorId, @NotBlank @Size(max = 20) String ufOuRegiaoMilitar,
                        @NotNull @PastOrPresent(message = "A emissão não pode ser futura.") LocalDate dataEmissao,
                        @FutureOrPresent(message = "A credencial está vencida.") LocalDate dataValidade,
                        @NotNull Boolean possuiDeclaracaoSegurancaAcervo, @NotNull Boolean principal) {
        }

        public record CredencialResponseDTO(
                        Long id, EnumItemDTO tipoCredencial, String numeroCredencial,
                        EnumItemDTO orgaoEmissor, String ufOuRegiaoMilitar, LocalDate dataEmissao,
                        LocalDate dataValidade, Boolean possuiDeclaracaoSegurancaAcervo,
                        Boolean principal, EnumItemDTO statusValidacao) {
        }

        public record EnderecoDTO(
                        @NotBlank @Size(max = 60) String apelido, @NotBlank @Size(max = 150) String destinatario, @NotBlank String cep,
                        @NotBlank @Size(max = 200) String logradouro, @NotBlank @Size(max = 20) String numero, @Size(max = 100) String complemento,
                        @NotBlank @Size(max = 100) String bairro, @Pattern(regexp = "[0-9]{7}") String codigoIbge, String uf,
                        @Size(max = 150) String municipioNome,
                        @NotNull Integer tipoEnderecoId, @NotNull Boolean possuiCofreHomologado,
                        @NotNull Boolean principal) {
        }

        public record EnderecoResponseDTO(
                        Long id, String apelido, String destinatario, String cep, String logradouro,
                        String numero, String complemento, String bairro, MunicipioResponseDTO municipio,
                        EnumItemDTO tipoEndereco, Boolean possuiCofreHomologado, Boolean principal) {
        }

        public record ClienteResponseDTO(
                        Long id, String nomeCompleto, String email, String cpf,
                        String rgNumero, String rgOrgaoExpedidor, String rgUfSigla,
                        LocalDate dataNascimento, String nomeMae, String ocupacaoLicita,
                        EnumItemDTO categoriaAdquirente, boolean idadeMinimaAtendida,
                        List<TelefoneResponseDTO> telefones, List<CredencialResponseDTO> credenciais,
                        List<EnderecoResponseDTO> enderecos, Boolean ativo, Long versao) {
        }

        public record TransportadoraPceDTO(
                        @NotBlank @Size(max = 150) String razaoSocial, @NotBlank @Size(max = 100) String nomeFantasia, @NotBlank String cnpj,
                        @NotBlank @Size(max = 30) String numeroCrExercito, @NotNull @FutureOrPresent(message = "O CR está vencido.") LocalDate validadeCrExercito,
                        @NotBlank @Size(max = 20) String regiaoMilitarVinculacao, @NotNull Integer modalTransporteId,
                        @Size(max = 40) String codigoHomologacaoAnac, @NotNull Boolean planoSegurancaAprovado,
                        @NotNull Boolean rastreamentoSatelitalAtivo, @Size(max = 500) String urlRastreioPadrao,
                        @NotNull @jakarta.validation.constraints.PositiveOrZero BigDecimal valorBaseFrete, @NotNull @jakarta.validation.constraints.PositiveOrZero BigDecimal aliquotaSeguroPercentual,
                        @NotNull @Positive Integer prazoMedioDiasUteis, List<String> ufsAtendidas,
                        @NotNull Boolean ativo, Long versao) {
        }

        public record TransportadoraPceResponseDTO(
                        Long id, String razaoSocial, String nomeFantasia, String cnpj,
                        String numeroCrExercito, LocalDate validadeCrExercito, boolean crVigente,
                        String regiaoMilitarVinculacao, EnumItemDTO modalTransporte,
                        String codigoHomologacaoAnac, Boolean planoSegurancaAprovado,
                        Boolean rastreamentoSatelitalAtivo, String urlRastreioPadrao,
                        BigDecimal valorBaseFrete, BigDecimal aliquotaSeguroPercentual,
                        Integer prazoMedioDiasUteis, List<String> ufsAtendidas, Boolean ativo, Long versao) {
        }

        public record UnidadeRetiradaDTO(
                        @NotBlank @Pattern(regexp = "[0-9]{7}") String codigoIbgeMunicipio,
                        @NotBlank @Size(max = 30) String codigoUnidade,
                        @NotBlank @Size(max = 150) String nome, @NotNull Integer tipoUnidadeId, @NotBlank String cnpj,
                        @NotBlank @Size(max = 30) String numeroCrExercito, @Pattern(regexp = "[A-Za-z]{3}") String siglaIataAeroporto,
                        @NotBlank @Pattern(regexp = "[0-9]{10,11}|\\([0-9]{2}\\) [0-9]{4,5}-[0-9]{4}") String telefoneContato,
                        @NotBlank @Email @Size(max = 254) String emailContato,
                        @NotBlank @Size(max = 150) String horarioAtendimento, @NotBlank String cep,
                        @NotBlank @Size(max = 200) String logradouro, @NotBlank @Size(max = 20) String numero, @Size(max = 100) String complemento,
                        @NotBlank @Size(max = 100) String bairro, @NotNull @jakarta.validation.constraints.PositiveOrZero BigDecimal taxaOperacionalRetirada,
                        @NotNull @Positive Integer prazoDisponibilizacaoDias, @NotNull Boolean ativo, Long versao) {
        }

        public record UnidadeRetiradaResponseDTO(
                        Long id, String codigoUnidade, String nome, EnumItemDTO tipoUnidade,
                        String cnpj, String numeroCrExercito, String siglaIataAeroporto,
                        String telefoneContato, String emailContato, String horarioAtendimento,
                        String cep, String logradouro, String numero, String complemento,
                        String bairro, MunicipioResponseDTO municipio,
                        BigDecimal taxaOperacionalRetirada, Integer prazoDisponibilizacaoDias,
                        Boolean ativo, Long versao) {
        }

        public record OpcoesLogisticaPceResponseDTO(
                        String ufConsultada,
                        List<UnidadeRetiradaResponseDTO> unidadesLojaEClube,
                        List<UnidadeRetiradaResponseDTO> terminaisAereosTeca,
                        List<TransportadoraPceResponseDTO> transportadorasPceHabilitadas) {
        }

        public record ItemCheckoutDTO(
                        @NotNull Long armaId, @NotNull @Positive Integer quantidade,
                        BigDecimal precoEsperado) {
        }

        public record RevisaoCheckoutDTO(
                        @NotNull Long enderecoId,
                        @NotNull Integer modalidadeEntregaId,
                        Long unidadeRetiradaId,
                        Long transportadoraPceId,
                        String codigoCupom,
                        @NotEmpty List<@Valid ItemCheckoutDTO> itens) {
        }

        public record RevisaoCheckoutResponseDTO(
                        BigDecimal subtotal, BigDecimal valorDesconto, String codigoCupomAplicado,
                        BigDecimal frete, BigDecimal valorSeguroPce, BigDecimal total,
                        Integer prazoEstimadoDiasUteis, EnumItemDTO modalidadeEntrega,
                        String destinoLogisticoResumo, boolean clienteElegivel, List<String> avisosLegais) {
        }

        public record CriarPedidoDTO(
                        @NotNull UUID chaveCheckout,
                        @NotNull Long enderecoId,
                        @NotNull Integer modalidadeEntregaId,
                        Long unidadeRetiradaId,
                        Long transportadoraPceId,
                        String codigoCupom,
                        @NotNull Boolean declaracaoTermosLegaisAceita,
                        BigDecimal freteEsperado,
                        @NotEmpty List<@Valid ItemCheckoutDTO> itens) {
        }

        public record IniciarPagamentoStripeDTO(
                        @NotNull UUID chaveIdempotencia,
                        @NotNull Integer formaPagamentoId,
                        Boolean simularAprovacaoImediata) {
        }

        public record SubmeterDocumentoConformidadeDTO(
                        @NotNull Integer tipoDocumentoId,
                        @NotBlank String numeroDocumento,
                        @NotNull Integer orgaoEmissorId,
                        @Size(max = 2) String ufEmissora,
                        @NotNull @PastOrPresent(message = "A emissão não pode ser futura.") LocalDate dataEmissao,
                        @NotNull(message = "Informe a validade do documento.")
                        @FutureOrPresent(message = "O documento está vencido.") LocalDate dataValidade,
                        @NotBlank @Size(max = 2048) String arquivoUrl,
                        @Size(max = 255) String nomeArquivo,
                        @Size(max = 80) String mimeType) {
        }

        public record AnalisarDocumentoAdminDTO(
                        @NotNull Boolean aprovado,
                        @Size(max = 500) String motivoRejeicao,
                        @Size(max = 1000) String parecerGeral) {
        }

        public record FaturarAlocarSerieAdminDTO(
                        @NotBlank @Size(max = 20) String numeroNota,
                        @NotBlank @Size(max = 10) String serieNota,
                        @NotBlank String chaveAcessoNfe,
                        String codigoAutenticidade,
                        @NotBlank @Pattern(regexp = "[0-9]{4}") String cfop,
                        String danfeUrl,
                        @NotBlank @Size(max = 50) String protocoloComunicacaoVenda48h,
                        List<@NotBlank String> numerosSerie) {
        }

        public record DevolucaoFiscalDTO(String chaveDevolucao,
                        @jakarta.validation.constraints.Size(max = 60) String protocoloCancelamento,
                        @NotBlank @jakarta.validation.constraints.Size(max = 200) String motivo) {}

        public record RegistrarGuiaTrafegoDTO(
                        @NotBlank String numeroGuia,
                        @NotNull Integer tipoGuiaId,
                        @NotNull Integer orgaoEmissorId,
                        @NotBlank @Size(max = 60) String codigoVerificacao,
                        @NotBlank @Size(max = 255) String origemTrajeto,
                        @NotBlank @Size(max = 255) String destinoAcervo,
                        @NotNull LocalDate validaDe,
                        @NotNull LocalDate validaAte,
                        @NotNull Boolean armaDesmuniciadaConfirmada,
                        String arquivoGuiaUrl) {
        }

        public record LiberarLogisticaAdminDTO(
                        @NotNull Long guiaId,
                        @jakarta.validation.constraints.NotEmpty List<@NotBlank String> seriesConferidas,
                        @Size(max = 80) String codigoRastreio,
                        String observacao) {
        }

        public record ConfirmarEntregaTitularAdminDTO(
                        @NotBlank @Size(max = 150) String recebedorNomeTitular,
                        @NotBlank String recebedorCpfVerificado,
                        String observacao) {
        }

        public record EstornarPedidoDTO(@NotBlank @Size(max = 300) String motivo) {
        }

        public record DocumentoConformidadeResponseDTO(
                        Long id, EnumItemDTO tipoDocumento, String numeroDocumento,
                        EnumItemDTO orgaoEmissor, String ufEmissora, LocalDate dataEmissao,
                        LocalDate dataValidade, String arquivoUrl, String nomeArquivo,
                        EnumItemDTO statusValidacao, String motivoRejeicao,
                        Instant submetidoEm, Instant avaliadoEm) {
        }

        public record NotaFiscalResponseDTO(
                        Long id, String numeroNota, String serieNota, String chaveAcessoNfe,
                        String cfop, BigDecimal valorProdutos, BigDecimal valorTotalNota,
                        Instant emitidaEm, String danfeUrl, boolean alocacaoEncerrada) {
        }

        public record GuiaTrafegoResponseDTO(
                        Long id, String numeroGuia, EnumItemDTO tipoGuia, EnumItemDTO orgaoEmissor,
                        String codigoVerificacao, String origemTrajeto, String destinoAcervo,
                        String numerosSerieAcobertados, LocalDate validaDe, LocalDate validaAte,
                        Boolean armaDesmuniciadaConfirmada, String arquivoGuiaUrl, Instant conferidaEm) {
        }

        public record ProcessoConformidadeResponseDTO(
                        Long id, String protocoloInterno, EnumItemDTO orgaoRegulador,
                        EnumItemDTO faseAtual, String protocoloVenda48h, Instant vendaComunicadaEm,
                        Instant prazoLimite48h, Instant aprovadoEntregaEm, String parecerGeral,
                        List<DocumentoConformidadeResponseDTO> documentos) {
        }

        public record ItemHistoricoDTO(Long id, String nomeArma, Integer quantidade) {
        }

        public record PedidoHistoricoDTO(Long id, String codigoPedido, Instant criadoEm, EnumItemDTO status,
                        List<ItemHistoricoDTO> itens) {
        }

        public record ItemPedidoResponseDTO(
                        Long id, Long armaId, String sku, String nomeArma, String modelo,
                        String marca, String calibre, EnumItemDTO classificacaoLegal,
                        String acabamento, Integer quantidade, BigDecimal precoUnitario,
                        BigDecimal subtotal, List<String> numerosSerieAlocados, List<String> numerosSerieReservados) {
        }

        public record PagamentoResponseDTO(
                        Long id, UUID chaveIdempotencia, EnumItemDTO provedor, EnumItemDTO forma,
                        EnumItemDTO status, BigDecimal valor, Long valorCentavos, String moeda,
                        String stripePaymentIntentId, String stripeClientSecret, String stripeCheckoutUrl,
                        String bandeiraCartao, String ultimosQuatroDigitos,
                        String comprovanteUrl, Instant processadoEm, Instant estornadoEm) {
        }

        public record EventoPedidoResponseDTO(
                        Long id, EnumItemDTO status, Instant ocorridoEm, String etapa, String descricao) {
        }

        public record EnderecoGuardaResponseDTO(
                        String destinatarioTitular, String cpfTitular, String cep, String logradouro,
                        String numero, String complemento, String bairro, String municipio, String uf) {
        }

        public record PedidoResponseDTO(
                        Long id, String codigoPedido, UUID chaveCheckout, Long clienteId,
                        String clienteNome, String clienteCpf, EnumItemDTO status,
                        EnumItemDTO modalidadeEntrega, BigDecimal subtotal, BigDecimal valorDesconto,
                        String codigoCupom, BigDecimal frete, BigDecimal valorSeguroPce, BigDecimal total,
                        Integer prazoEstimadoDiasUteis, String transportadora, String unidadeRetirada,
                        String codigoRastreio, Instant criadoEm, Instant expiraPagamentoEm,
                        Instant pagoEm, Instant liberadoLogisticaEm, Instant entregueEm,
                        String recebedorNomeTitular, Instant estornadoEm, String motivoCancelamentoEstorno,
                        EnderecoGuardaResponseDTO enderecoGuarda, List<ItemPedidoResponseDTO> itens,
                        ProcessoConformidadeResponseDTO conformidade, NotaFiscalResponseDTO notaFiscal,
                        List<GuiaTrafegoResponseDTO> guiasTrafego, List<PagamentoResponseDTO> pagamentos,
                        List<EventoPedidoResponseDTO> eventos, Long versao) {
        }

        public record UploadArquivoResponseDTO(
                        String chave, String url, String nomeOriginal, String mimeType, long tamanhoBytes) {
        }
}
