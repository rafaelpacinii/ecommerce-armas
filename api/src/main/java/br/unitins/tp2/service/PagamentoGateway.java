package br.unitins.tp2.service;

import java.util.UUID;
import br.unitins.tp2.model.FormaPagamento;
import br.unitins.tp2.model.Pagamento;
import br.unitins.tp2.model.Pedido;

public interface PagamentoGateway {
    Pagamento criarIntencaoPagamento(Pedido pedido, FormaPagamento forma, UUID chaveIdempotencia, boolean aprovarSimulado);
    void estornarPagamento(Pagamento pagamento, String motivo);
}
