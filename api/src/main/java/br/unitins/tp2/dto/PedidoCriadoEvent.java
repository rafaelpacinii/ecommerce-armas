package br.unitins.tp2.dto;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record PedidoCriadoEvent(
        UUID eventoId,
        Long pedidoId,
        String codigoPedido,
        UUID chaveCheckout,
        Long clienteId,
        Long valorTotalCentavos,
        String moeda,
        List<ItemPedidoEventoDTO> itens,
        Instant ocorridoEm) {

    public PedidoCriadoEvent {
        itens = List.copyOf(itens);
    }

    public record ItemPedidoEventoDTO(Long armaId, String sku, String nomeArma, Integer quantidade) {}
}
