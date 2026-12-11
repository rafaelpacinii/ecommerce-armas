package br.unitins.tp2.dto;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

public final class PedidoCatalogoDTO {
    private PedidoCatalogoDTO() {}

    public enum Perfil { CIDADAO, CAC, SERVIDOR }
    public enum Modalidade { ENTREGA_PADRAO, ENTREGA_APOS_ANALISE, RETIRADA }
    public enum Pagamento { PENDENTE, CONFIRMADO, RECUSADO, ESTORNO_PENDENTE, ESTORNADO }
    public enum Etapa {
        AGUARDANDO_PAGAMENTO, PAGAMENTO_RECUSADO, CANCELADO, ESTORNO_PENDENTE, ESTORNADO,
        RESERVADO, ANALISE_INICIAL, CORRECAO_INICIAL, AGUARDANDO_REGISTRO,
        ANALISE_REGISTRO, CORRECAO_REGISTRO, DISPONIVEL_RETIRADA, RETIRADA_AGENDADA,
        RETIRADA_CONCLUIDA, AGUARDANDO_ENTREGA, EM_ENTREGA, ENTREGA_CONCLUIDA
    }
    public enum Acao {
        CONFIRMAR_PAGAMENTO, RECUSAR_PAGAMENTO, CANCELAR, ENVIAR_AMOSTRA, AGENDAR,
        ACEITAR, SOLICITAR_CORRECAO, CONFIRMAR_RETIRADA, INICIAR_ENTREGA, CONFIRMAR_RECEBIMENTO
    }
    public enum TipoDocumento { INICIAL, REGISTRO }
    public enum Amostra {
        LEGIVEL("Arquivo de referência sem validade documental\nVersão legível para conferência."),
        ILEGIVEL("Arquivo de referência sem validade documental\n████████████");
        private final String previa;
        Amostra(String previa) { this.previa = previa; }
        public String previa() { return previa; }
    }
    public enum Horario { MANHA, TARDE }
    public enum PendenciaConta { SENHA, PERFIL, DATA_NASCIMENTO, CONFIRMACAO_CADASTRO }
    public record Elegibilidade(boolean apto, String motivo, List<PendenciaConta> pendencias) {}
    public record Produto(String codigo, String nome, boolean exigeAnalise, int precoCentavos, int disponivel) {}
    public record Escolha(@NotBlank @Size(max = 40) String codigo, @Min(1) @Max(5) int quantidade) {}
    public record Criar(@NotNull Modalidade modalidade,
                        @NotEmpty @Size(max = 10) List<@NotNull @Valid Escolha> itens) {}
    public record Comando(@NotNull Acao acao, Amostra amostra, Horario horario,
                          @Size(max = 300) String motivo, @Positive Integer versao) {}
    public record Item(String codigo, String nome, int quantidade, int precoCentavos, boolean exigeAnalise, boolean publicado) {}
    public record Unidade(String serial, String status) {}
    public record Documento(TipoDocumento etapa, int versao, Amostra amostra, String previa,
                            String decisao, String motivo, Instant enviadoEm, Instant revisadoEm) {}
    public record Evento(String autor, Etapa anterior, Etapa atual, String descricao, Instant em) {}
    public record Resumo(UUID id, Perfil perfil, Modalidade modalidade, Etapa etapa, Pagamento pagamento,
                         Instant criadoEm, Instant atualizadoEm) {}
    public record Detalhe(Resumo pedido, int totalCentavos, List<Item> itens,
                          List<Unidade> unidades, List<Documento> documentos, List<Evento> historico,
                          String nota, Horario horario, Instant expiraEm, List<Acao> acoes, boolean stripe) {}
    public record Checkout(String url) {}
    public record Pagina(List<Resumo> pedidos, long total, int pagina, int tamanho) {}
}
