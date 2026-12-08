package br.unitins.tp2;

import static org.junit.jupiter.api.Assertions.*;

import java.lang.reflect.Field;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.nio.file.Path;
import java.time.Instant;
import java.util.UUID;
import br.unitins.tp2.exception.ValidationException;
import br.unitins.tp2.model.*;
import br.unitins.tp2.model.converterjpa.StatusPedidoConverter;
import br.unitins.tp2.service.ArmazenamentoArquivoService;
import br.unitins.tp2.service.CatalogoService;
import br.unitins.tp2.service.SimuladorPagamentoGateway;
import br.unitins.tp2.service.ViaCepService;
import br.unitins.tp2.validation.ValidadorFormatoSinarmSigma;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

class DominioPedidoPagamentoStorageTest {

    @Test
    void calculaTotaisBigDecimalCentavosStripeECupomSemNegativar() {
        Pedido pedido = new Pedido();
        ItemPedido item = new ItemPedido();
        item.setPedido(pedido);
        item.setPrecoUnitario(new BigDecimal("5890.00"));
        item.setQuantidade(2);
        pedido.getItens().add(item);

        Cupom cupom = new Cupom();
        cupom.setTipoDesconto(TipoDesconto.PERCENTUAL);
        cupom.setValorDesconto(new BigDecimal("5.00"));
        cupom.setValorMinimoPedido(new BigDecimal("3000.00"));
        cupom.setValidoDe(Instant.now().minusSeconds(60));
        cupom.setValidoAte(Instant.now().plusSeconds(3600));
        cupom.setAtivo(true);

        BigDecimal desc = cupom.calcularDesconto(pedido.getSubtotal());
        assertEquals(new BigDecimal("589.00"), desc);

        pedido.setValorDesconto(desc);
        pedido.setFrete(new BigDecimal("249.90"));
        pedido.setValorSeguroPce(new BigDecimal("212.04"));
        assertEquals(new BigDecimal("11652.94"), pedido.getTotal());

        SimuladorPagamentoGateway gw = new SimuladorPagamentoGateway();
        Pagamento pg = gw.criarIntencaoPagamento(pedido, FormaPagamento.CARTAO_CREDITO, UUID.randomUUID(), true);
        assertEquals(1165294L, pg.getValorCentavos());
        assertEquals(StatusPagamento.APROVADO, pg.getStatus());

        StatusPedidoConverter conv = new StatusPedidoConverter();
        assertEquals(StatusPedido.FATURADO_AGUARDANDO_CRAF_GT,
                conv.convertToEntityAttribute(conv.convertToDatabaseColumn(StatusPedido.FATURADO_AGUARDANDO_CRAF_GT)));
    }

    @Test
    void validaMagicBytesPngPdfERejeitaArquivoFalso(@TempDir Path tempDir) throws Exception {
        ArmazenamentoArquivoService storage = new ArmazenamentoArquivoService();
        Field f = ArmazenamentoArquivoService.class.getDeclaredField("uploadsDiretorio");
        f.setAccessible(true);
        f.set(storage, tempDir.toString());

        byte[] validPng = new byte[]{(byte) 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00};
        var salvoPng = storage.salvarArquivoValidado("armas", "foto.png", validPng);
        assertEquals("image/png", salvoPng.mimeType());
        assertThrows(ValidationException.class,
                () -> storage.salvarArquivoValidado("documentos", "parcial.png", validPng));
        var pixels = new java.awt.image.BufferedImage(1, 1, java.awt.image.BufferedImage.TYPE_INT_RGB);
        for (String tipo : java.util.List.of("png", "jpeg")) {
            var imagem = new java.io.ByteArrayOutputStream();
            assertTrue(javax.imageio.ImageIO.write(pixels, tipo, imagem));
            assertEquals("image/" + tipo, storage.salvarArquivoValidado("documentos", "demo", imagem.toByteArray()).mimeType());
            byte[] incompleta = java.util.Arrays.copyOf(imagem.toByteArray(), imagem.size() - 2);
            assertThrows(ValidationException.class, () -> storage.salvarArquivoValidado("documentos", "demo", incompleta));
        }

        byte[] validPdf;
        try (var doc = new org.apache.pdfbox.pdmodel.PDDocument();
             var out = new java.io.ByteArrayOutputStream()) {
            doc.addPage(new org.apache.pdfbox.pdmodel.PDPage());
            doc.save(out);
            validPdf = out.toByteArray();
        }
        assertThrows(ValidationException.class, () -> storage.salvarArquivoValidado("documentos", "truncado.pdf",
                "%PDF-1.7".getBytes(StandardCharsets.US_ASCII)));
        var salvoPdf = storage.salvarArquivoValidado("documentos", "craf.pdf", validPdf);
        assertEquals("application/pdf", salvoPdf.mimeType());

        byte[] fakeHtml = "<html><script>alert(1)</script></html>".getBytes(StandardCharsets.UTF_8);
        assertThrows(ValidationException.class, () -> storage.salvarArquivoValidado("armas", "fake.png", fakeHtml));
        assertThrows(ValidationException.class, () -> storage.salvarArquivoValidado("armas", "craf.pdf", validPdf));

        var docCarregado = storage.carregarDocumentoPrivadoPorUrlOuChave(salvoPdf.url());
        assertEquals("application/pdf", docCarregado.mimeType());
        assertArrayEquals(validPdf, docCarregado.bytes());
    }

    @Test
    void viaCepRetornaFallbackManualQuandoIndisponivelEDominiosEstaoCompletos() throws Exception {
        ViaCepService viaCep = new ViaCepService();
        Field valField = ViaCepService.class.getDeclaredField("validador");
        valField.setAccessible(true);
        valField.set(viaCep, new ValidadorFormatoSinarmSigma());

        Field enabledField = ViaCepService.class.getDeclaredField("viaCepEnabled");
        enabledField.setAccessible(true);
        enabledField.set(viaCep, false);

        var res = viaCep.consultarCep("77001-090");
        assertEquals("77001090", res.cep());
        assertFalse(res.encontrado());
        assertFalse(res.servicoDisponivel());
        assertTrue(res.preenchimentoManualPermitido());
        assertNotNull(res.mensagem());

        CatalogoService catalogo = new CatalogoService();
        var dominios = catalogo.obterDominios();
        assertTrue(dominios.containsKey("especies"));
        assertTrue(dominios.containsKey("categoriasAdquirente"));
        assertTrue(dominios.containsKey("modalidadesEntrega"));
        assertFalse(dominios.get("statusPedido").isEmpty());
    }
}
