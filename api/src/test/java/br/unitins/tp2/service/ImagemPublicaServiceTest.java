package br.unitins.tp2.service;

import static org.junit.jupiter.api.Assertions.*;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.attribute.FileTime;
import java.time.Duration;
import java.time.Instant;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Stream;
import br.unitins.tp2.exception.ConflitoNegocioException;
import br.unitins.tp2.exception.ResourceNotFoundException;
import br.unitins.tp2.model.Administrador;
import br.unitins.tp2.model.PermissaoAdministrativa;
import br.unitins.tp2.repository.ImagemArmaRepository;
import jakarta.ws.rs.ServiceUnavailableException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import software.amazon.awssdk.services.s3.model.HeadObjectResponse;
import software.amazon.awssdk.services.s3.model.ListObjectsV2Response;
import software.amazon.awssdk.services.s3.model.S3Object;

class ImagemPublicaServiceTest {
    static final String NOME = "abcd0123-abcd-4321-8abc-123456789abc.png";
    static final String OUTRO_NOME = "abcd0123-abcd-4321-8abc-123456789abd.png";
    static final String TERCEIRO_NOME = "abcd0123-abcd-4321-8abc-123456789abe.png";
    static final String CHAVE = "marcas/" + NOME;
    static final String OUTRA_CHAVE = "marcas/" + OUTRO_NOME;
    final Referencias referencias = new Referencias();
    final Objetos storage = new Objetos();
    final ImagemPublicaService service = new ImagemPublicaService();
    @TempDir Path uploads;

    @BeforeEach
    void configurar() {
        service.storage = storage;
        service.imagens = referencias;
        service.carencia = Duration.ofHours(24);
        storage.uploadsDiretorio = uploads.toString();
    }

    @Test
    void percorrePaginasEExcluiSomenteImagensAntigasSemVinculo() {
        referencias.url = "https://demo.invalid/base/" + CHAVE + "?cache=1#logo";
        storage.paginado = true;

        service.limparSemVinculo();

        assertEquals(Set.of(OUTRA_CHAVE), storage.excluidos);
        assertEquals(Set.of(OUTRA_CHAVE), referencias.reservas);
    }

    @Test
    void confereNovamenteOvinculoEAIdadeAntesDeReservar() {
        referencias.vincularAoBloquear = "https://demo.invalid/" + CHAVE;
        service.limparSemVinculo();
        assertTrue(storage.excluidos.isEmpty());
        assertTrue(referencias.reservas.isEmpty());

        referencias.vincularAoBloquear = null;
        referencias.url = null;
        storage.metadados = Instant.now();
        service.limparSemVinculo();
        assertTrue(storage.excluidos.isEmpty());
        assertTrue(referencias.reservas.isEmpty());
    }

    @Test
    void repeteUmaFalhaDeExclusaoNaProximaExecucao() {
        storage.falhar = true;
        service.limparSemVinculo();
        assertTrue(storage.excluidos.isEmpty());
        assertEquals(Set.of(CHAVE), referencias.reservas);
        assertThrows(ConflitoNegocioException.class, () -> service.verificarVinculo("/api/arquivos/" + CHAVE));

        storage.falhar = false;
        service.limparSemVinculo();
        assertEquals(Set.of(CHAVE), storage.excluidos);
    }

    @Test
    void limpaUploadsLocaisSemSeguirLinksOuTocarDocumentos() throws Exception {
        storage.disponivel = false;
        Path marcas = Files.createDirectory(uploads.resolve("marcas"));
        Path documentos = Files.createDirectory(uploads.resolve("documentos"));
        Path vinculado = Files.writeString(marcas.resolve(NOME), "linked");
        Path antigo = Files.writeString(marcas.resolve(OUTRO_NOME), "orphan");
        Path recente = Files.writeString(marcas.resolve(TERCEIRO_NOME), "recent");
        Path privado = Files.writeString(documentos.resolve(OUTRO_NOME), "private");
        Path link = Files.createSymbolicLink(Files.createDirectory(uploads.resolve("armas")).resolve(OUTRO_NOME), privado);
        for (Path arquivo : List.of(vinculado, antigo, privado)) {
            Files.setLastModifiedTime(arquivo, FileTime.from(Instant.EPOCH));
        }
        referencias.url = "/api/arquivos/" + CHAVE;

        service.limparSemVinculo();

        assertFalse(Files.exists(antigo));
        assertTrue(Files.exists(vinculado));
        assertTrue(Files.exists(recente));
        assertTrue(Files.exists(privado));
        assertTrue(Files.isSymbolicLink(link));
        assertEquals(Set.of(OUTRA_CHAVE), referencias.reservas);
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

    @Test
    void uploadPublicoExigePermissaoDoCadastroEPermiteLeitura(@TempDir Path temp) {
        var storage = new ArmazenamentoArquivoService();
        storage.uploadsDiretorio = temp.toString();
        var permissoes = new java.util.ArrayList<PermissaoAdministrativa>();
        storage.auth = new AuthService() {
            @Override public Administrador exigir(PermissaoAdministrativa permissao) {
                permissoes.add(permissao);
                return null;
            }
        };
        byte[] png = java.util.Base64.getDecoder().decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==");
        for (String destino : List.of("marcas", "armas")) {
            var upload = storage.receber(destino, null, "foto.png", png);
            assertTrue(upload.url().startsWith("/arquivos/" + destino + "/"));
            assertArrayEquals(png, storage.originalPublico(upload.url()).bytes());
        }
        assertEquals(List.of(PermissaoAdministrativa.TABELAS_REFERENCIA, PermissaoAdministrativa.CATALOGO_ARMAS), permissoes);
        storage.r2Enabled = true;
        assertThrows(ServiceUnavailableException.class, () -> storage.receber("marcas", null, "logo.png", png));
    }

    static class Referencias extends ImagemArmaRepository {
        String url;
        String vincularAoBloquear;
        final Set<String> reservas = new HashSet<>();
        @Override public Stream<String> urlsEmUso() { return Stream.ofNullable(url); }
        @Override public void bloquearExclusao() {
            if (vincularAoBloquear != null) url = vincularAoBloquear;
        }
        @Override public void bloquearVinculo() {}
        @Override public void reservar(String chave) { reservas.add(chave); }
        @Override public boolean reservada(String nome) { return reservas.contains("marcas/" + nome); }
    }

    static class Objetos extends ArmazenamentoArquivoService {
        Instant metadados = Instant.EPOCH;
        boolean disponivel = true;
        boolean paginado;
        boolean falhar;
        final Set<String> excluidos = new HashSet<>();

        @Override public boolean usaArmazenamentoS3() { return disponivel; }
        @Override ListObjectsV2Response listarImagens(String destino, String cursor, int size) {
            var pagina = ListObjectsV2Response.builder();
            if (!"marcas".equals(destino)) return pagina.build();
            if (cursor != null) {
                return pagina.contents(S3Object.builder().key(OUTRA_CHAVE).lastModified(Instant.EPOCH).build()).build();
            }
            return pagina.nextContinuationToken(paginado ? "pagina-seguinte" : null)
                    .contents(S3Object.builder().key(CHAVE).lastModified(Instant.EPOCH).build(),
                            S3Object.builder().key("marcas/outro.png").lastModified(Instant.EPOCH).build(),
                            S3Object.builder().key("documentos/" + NOME).lastModified(Instant.EPOCH).build(),
                            S3Object.builder().key("marcas/" + TERCEIRO_NOME).lastModified(Instant.now()).build())
                    .build();
        }

        @Override HeadObjectResponse metadadosImagem(String chave) {
            return HeadObjectResponse.builder().lastModified(metadados).eTag("v1").build();
        }

        @Override void excluirImagem(String chave, String etag) {
            assertEquals("v1", etag);
            if (falhar) throw new ServiceUnavailableException();
            excluidos.add(chave);
        }
    }
}
