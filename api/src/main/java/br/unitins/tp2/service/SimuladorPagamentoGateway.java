package br.unitins.tp2.service;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;
import br.unitins.tp2.model.FormaPagamento;
import br.unitins.tp2.model.Pagamento;
import br.unitins.tp2.model.Pedido;
import br.unitins.tp2.model.ProvedorPagamento;
import br.unitins.tp2.model.StatusPagamento;
import jakarta.enterprise.context.ApplicationScoped;

@ApplicationScoped
public class SimuladorPagamentoGateway implements PagamentoGateway {

    @Override
    public Pagamento criarIntencaoPagamento(Pedido pedido, FormaPagamento forma, UUID chaveIdempotencia, boolean aprovarSimulado) {
        BigDecimal total = pedido.getTotal();
        long centavos = total.movePointRight(2).longValueExact();
        Pagamento pg = new Pagamento();
        pg.setPedido(pedido);
        pg.setChaveIdempotencia(chaveIdempotencia);
        pg.setProvedor(ProvedorPagamento.SIMULADOR_DEV_TEST);
        pg.setForma(forma);
        pg.setValor(total);
        pg.setValorCentavos(centavos);
        pg.setMoeda("BRL");
        String suffix = chaveIdempotencia.toString().replace("-", "").substring(0, 16);
        pg.setStripePaymentIntentId("pi_sim_" + suffix);
        pg.setStripeClientSecret("pi_sim_" + suffix + "_secret_demo");
        if (aprovarSimulado) {
            pg.setStatus(StatusPagamento.APROVADO);
            pg.setProcessadoEm(Instant.now());
            pg.setStripeChargeId("ch_sim_" + suffix);
            if (forma == FormaPagamento.CARTAO_CREDITO) {
                pg.setBandeiraCartao("VISA");
                pg.setUltimosQuatroDigitos("4242");
            }
        } else {
            pg.setStatus(StatusPagamento.PENDENTE);
        }
        return pg;
    }

    @Override
    public void estornarPagamento(Pagamento pagamento, String motivo) {
        pagamento.setStripeRefundId("re_sim_" + pagamento.getId());
        pagamento.setStatus(StatusPagamento.ESTORNADO);
        pagamento.setEstornadoEm(Instant.now());
    }
}
