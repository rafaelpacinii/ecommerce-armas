package br.unitins.tp2.service;

import static org.junit.jupiter.api.Assertions.*;

import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.time.Instant;
import java.util.HashSet;
import java.util.Set;
import java.util.stream.Stream;
import br.unitins.tp2.exception.ConflitoNegocioException;
import br.unitins.tp2.exception.ResourceNotFoundException;
import br.unitins.tp2.exception.ValidationException;
import br.unitins.tp2.repository.ImagemArmaRepository;
import jakarta.ws.rs.ServiceUnavailableException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import software.amazon.awssdk.services.s3.model.HeadObjectResponse;
import software.amazon.awssdk.services.s3.model.ListObjectsV2Response;
import software.amazon.awssdk.services.s3.model.S3Object;

class ImagemPublicaServiceTest {
    static final String NOME = "abcd0123-abcd-4321-8abc-123456789abc.png";
    static final String CHAVE = "marcas/" + NOME;
    final Referencias referencias = new Referencias();
    final Objetos storage = new Objetos();
    final ImagemPublicaService service = new ImagemPublicaService();

    ImagemPublicaServiceTest() {
        service.storage = storage;
        service.imagens = referencias;
        service.carencia = Duration.ofHours(24);
    }

    @Test
    void listaSomenteObjetosPublicosGerenciadosAntigosSemReferencia() {
        assertEquals(NOME, service.listar("marcas", null, 5).objetos().get(0).nome());
        referencias.url = "https://demo.invalid/base/" + CHAVE + "?cache=1#logo";
        var pagina = service.listar("marcas", null, 5);
        assertTrue(pagina.objetos().isEmpty());
        assertEquals("pagina-seguinte", pagina.proximoCursor());
        assertThrows(ConflitoNegocioException.class, () -> service.excluir("marcas", NOME));
        referencias.url = null;
        storage.data = Instant.now();
        assertTrue(service.listar("marcas", null, 5).objetos().isEmpty());
        assertThrows(ConflitoNegocioException.class, () -> service.excluir("marcas", NOME));
        assertFalse(storage.excluido);
        assertTrue(referencias.reservas.isEmpty());
    }

    @Test
    void reservaAntesDaExclusaoEPreservaReservaParaRepeticaoAposFalha() {
        storage.falhar = true;
        assertThrows(ServiceUnavailableException.class, () -> service.excluir("marcas", NOME));
        assertEquals(Set.of(CHAVE), referencias.reservas);
        assertThrows(ConflitoNegocioException.class, () -> service.verificarVinculo("/api/arquivos/" + CHAVE));
        storage.falhar = false;
        service.excluir("marcas", NOME);
        assertTrue(storage.excluido);
    }

    @Test
    void recusaPrefixosPrivadosNomesEstranhosEPaginacaoInvalida() {
        assertThrows(ValidationException.class, () -> service.listar("documentos", null, 1));
        assertThrows(ValidationException.class, () -> service.excluir("marcas", "../documentos/" + NOME));
        assertThrows(ValidationException.class, () -> service.listar("marcas", null, 51));
        storage.disponivel = false;
        assertFalse(service.listar("marcas", null, 5).disponivel());
    }

    @Test
    void baixaOsBytesLocaisERejeitaUrlPrivadaOuExterna(@TempDir Path temp) throws Exception {
        var local = new ArmazenamentoArquivoService();
        local.uploadsDiretorio = temp.toString();
        local.imagensDiretorio = temp.toString();
        byte[] png = java.util.Base64.getDecoder().decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==");
        Files.createDirectory(temp.resolve("marcas"));
        Files.write(temp.resolve(CHAVE), png);
        Files.write(temp.resolve("exemplo.png"), png);
        assertArrayEquals(png, local.originalPublico("/api/arquivos/" + CHAVE).bytes());
        assertEquals("image/png", local.originalPublico("/images/armas/exemplo.png").mimeType());
        for (String url : new String[] {"/arquivos/documentos/" + NOME, "https://externo.invalid/" + CHAVE,
                "/images/armas/../exemplo.png", "/arquivos/marcas/../documentos/" + NOME}) {
            assertThrows(ResourceNotFoundException.class, () -> local.originalPublico(url));
        }
    }

    static class Referencias extends ImagemArmaRepository {
        String url;
        final Set<String> reservas = new HashSet<>();
        @Override public Stream<String> urlsEmUso() { return Stream.ofNullable(url); }
        @Override public void bloquearExclusao() {}
        @Override public void bloquearVinculo() {}
        @Override public void reservar(String chave) { reservas.add(chave); }
        @Override public boolean reservada(String nome) { return reservas.contains("marcas/" + nome); }
    }

    static class Objetos extends ArmazenamentoArquivoService {
        Instant data = Instant.EPOCH;
        boolean disponivel = true;
        boolean falhar;
        boolean excluido;
        @Override public boolean usaArmazenamentoS3() { return disponivel; }
        @Override ListObjectsV2Response listarImagens(String destino, String cursor, int size) {
            return ListObjectsV2Response.builder().nextContinuationToken("pagina-seguinte")
                    .contents(Stream.of(CHAVE, "marcas/outro.png", "documentos/" + NOME)
                            .map(k -> S3Object.builder().key(k).lastModified(data).size(10L).build()).toList()).build();
        }
        @Override HeadObjectResponse metadadosImagem(String chave) {
            return HeadObjectResponse.builder().lastModified(data).eTag("v1").build();
        }
        @Override void excluirImagem(String chave, String etag) {
            assertEquals(CHAVE, chave);
            assertEquals("v1", etag);
            if (falhar) throw new ServiceUnavailableException();
            excluido = true;
        }
    }
}
