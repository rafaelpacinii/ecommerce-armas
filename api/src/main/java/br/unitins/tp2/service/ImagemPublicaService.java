package br.unitins.tp2.service;

import java.io.IOException;
import java.net.URI;
import java.nio.file.Files;
import java.nio.file.NoSuchFileException;
import java.nio.file.Path;
import java.nio.file.attribute.BasicFileAttributes;
import java.time.Duration;
import java.time.Instant;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

import br.unitins.tp2.exception.ConflitoNegocioException;
import br.unitins.tp2.exception.ResourceNotFoundException;
import br.unitins.tp2.repository.ImagemArmaRepository;
import io.quarkus.scheduler.Scheduled;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import org.eclipse.microprofile.config.inject.ConfigProperty;
import org.jboss.logging.Logger;

import static java.nio.file.LinkOption.NOFOLLOW_LINKS;

@ApplicationScoped
public class ImagemPublicaService {
    private static final Logger LOG = Logger.getLogger(ImagemPublicaService.class);
    private static final int TAMANHO_LOTE = 100;
    private static final Pattern NOME = Pattern.compile(
            "[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\\.(jpg|png|webp)");
    private static final Set<String> DESTINOS = Set.of("armas", "marcas");

    @Inject ImagemArmaRepository imagens;
    @Inject ArmazenamentoArquivoService storage;
    @ConfigProperty(name = "storage.r2.orphan-grace", defaultValue = "PT24H") Duration carencia;

    static boolean nomeGerenciado(String nome) {
        return nome != null && NOME.matcher(nome).matches();
    }

    static Optional<String> nomeEmReferencia(String url) {
        if (url == null || url.isBlank()) return Optional.empty();
        String caminho;
        try {
            caminho = URI.create(url.strip().replace('\\', '/')).getPath();
        } catch (IllegalArgumentException ex) {
            caminho = url.strip().split("[?#]", 2)[0].replace('\\', '/');
        }
        if (caminho == null) return Optional.empty();
        String nome = caminho.substring(caminho.lastIndexOf('/') + 1);
        return nomeGerenciado(nome) ? Optional.of(nome) : Optional.empty();
    }

    public ArmazenamentoArquivoService.ArquivoCarregado original(long produto, long imagem) {
        var registro = imagens.find("id = ?1 and arma.id = ?2", imagem, produto).firstResultOptional()
                .orElseThrow(() -> new ResourceNotFoundException("Imagem não encontrada."));
        return storage.originalPublico(registro.getUrl());
    }

    @Scheduled(every = "{storage.images.cleanup-interval:1h}", delayed = "1m",
            concurrentExecution = Scheduled.ConcurrentExecution.SKIP)
    void limparSemVinculo() {
        if (carencia.isNegative() || carencia.isZero()) {
            throw new IllegalStateException("The public image grace period must be positive.");
        }
        Instant limite = Instant.now().minus(carencia);
        Set<String> vinculadas = referenciadas();
        for (String destino : DESTINOS) {
            limparLocais(destino, limite, vinculadas);
            if (storage.usaArmazenamentoS3()) {
                try {
                    limparS3(destino, limite, vinculadas);
                } catch (RuntimeException ex) {
                    LOG.warnf("S3 image listing failed for %s. The next sweep will retry.", destino);
                }
            }
        }
    }

    private void limparS3(String destino, Instant limite, Set<String> vinculadas) {
        String prefixo = destino + "/";
        String cursor = null;
        do {
            var pagina = storage.listarImagens(destino, cursor, TAMANHO_LOTE);
            for (var objeto : pagina.contents()) {
                String chave = objeto.key();
                if (!chave.startsWith(prefixo) || objeto.lastModified() == null
                        || objeto.lastModified().isAfter(limite)) continue;
                String nome = chave.substring(prefixo.length());
                if (nomeGerenciado(nome) && !vinculadas.contains(nome)) {
                    excluirS3(chave, nome, limite);
                }
            }
            String proximo = pagina.nextContinuationToken();
            if (proximo != null && proximo.equals(cursor)) {
                throw new IllegalStateException("S3 image listing cursor did not advance.");
            }
            cursor = proximo;
        } while (cursor != null);
    }

    private void excluirS3(String chave, String nome, Instant limite) {
        try {
            var metadados = storage.metadadosImagem(chave);
            if (metadados != null && metadados.lastModified() != null && !metadados.lastModified().isAfter(limite)
                    && metadados.eTag() != null && !metadados.eTag().isBlank() && reservar(chave, nome)) {
                storage.excluirImagem(chave, metadados.eTag());
            }
        } catch (RuntimeException ex) {
            LOG.warn("An S3 image could not be removed. The next sweep will retry.");
        }
    }

    private void limparLocais(String destino, Instant limite, Set<String> vinculadas) {
        Path pasta = storage.pastaUploads(destino);
        if (!Files.isDirectory(pasta, NOFOLLOW_LINKS)) return;
        try (var arquivos = Files.newDirectoryStream(pasta)) {
            for (Path arquivo : arquivos) {
                String nome = arquivo.getFileName().toString();
                if (nomeGerenciado(nome) && !vinculadas.contains(nome)) {
                    excluirLocal(arquivo, destino + "/" + nome, nome, limite);
                }
            }
        } catch (IOException | java.nio.file.DirectoryIteratorException ex) {
            LOG.warnf("Local image listing failed for %s. The next sweep will retry.", destino);
        }
    }

    private void excluirLocal(Path arquivo, String chave, String nome, Instant limite) {
        try {
            var antes = Files.readAttributes(arquivo, BasicFileAttributes.class, NOFOLLOW_LINKS);
            if (!antes.isRegularFile() || antes.lastModifiedTime().toInstant().isAfter(limite)
                    || !reservar(chave, nome)) return;
            var atual = Files.readAttributes(arquivo, BasicFileAttributes.class, NOFOLLOW_LINKS);
            if (atual.isRegularFile() && Objects.equals(antes.fileKey(), atual.fileKey())
                    && antes.size() == atual.size() && antes.lastModifiedTime().equals(atual.lastModifiedTime())) {
                Files.deleteIfExists(arquivo);
            }
        } catch (NoSuchFileException ex) {
            // A concurrent sweep already removed the file.
        } catch (IOException | RuntimeException ex) {
            LOG.warn("A local image could not be removed. The next sweep will retry.");
        }
    }

    @Transactional
    Set<String> referenciadas() {
        try (var urls = imagens.urlsEmUso()) {
            return urls.flatMap(url -> nomeEmReferencia(url).stream()).collect(Collectors.toSet());
        }
    }

    @Transactional(Transactional.TxType.REQUIRES_NEW)
    boolean reservar(String chave, String nome) {
        imagens.bloquearExclusao();
        try (var urls = imagens.urlsEmUso()) {
            if (urls.flatMap(url -> nomeEmReferencia(url).stream()).anyMatch(nome::equals)) return false;
        }
        imagens.reservar(chave);
        return true;
    }

    @Transactional(Transactional.TxType.MANDATORY)
    public void verificarVinculo(String url) {
        nomeEmReferencia(url).ifPresent(nome -> {
            imagens.bloquearVinculo();
            if (imagens.reservada(nome)) {
                throw new ConflitoNegocioException("A imagem foi reservada para exclusão. Recarregue os dados.");
            }
        });
    }
}
