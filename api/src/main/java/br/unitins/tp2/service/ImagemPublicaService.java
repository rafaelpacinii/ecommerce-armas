package br.unitins.tp2.service;

import java.net.URI;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

import br.unitins.tp2.exception.ConflitoNegocioException;
import br.unitins.tp2.exception.ResourceNotFoundException;
import br.unitins.tp2.exception.ValidationException;
import br.unitins.tp2.repository.ImagemArmaRepository;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import org.eclipse.microprofile.config.inject.ConfigProperty;

@ApplicationScoped
public class ImagemPublicaService {
    private static final Pattern NOME = Pattern.compile(
            "[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\\.(jpg|png|webp)");
    private static final Set<String> DESTINOS = Set.of("armas", "marcas");

    public record Objeto(String nome, Instant alteradoEm, long bytes) {}
    public record Pagina(boolean disponivel, List<Objeto> objetos, String proximoCursor) {}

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

    public Pagina listar(String destino, String cursor, int size) {
        validarDestino(destino);
        if (size < 1 || size > 50 || (cursor != null && (cursor.isBlank() || cursor.length() > 4096))) {
            throw new ValidationException("pagina", "Tamanho ou cursor inválido.");
        }
        if (!storage.usaArmazenamentoS3()) return new Pagina(false, List.of(), null);
        var pagina = storage.listarImagens(destino, cursor, size);
        var limite = limiteCarencia();
        var antigas = pagina.contents().stream()
                .filter(o -> o.key().startsWith(destino + "/") && nomeGerenciado(o.key().substring(destino.length() + 1)))
                .filter(o -> o.lastModified() != null && !o.lastModified().isAfter(limite))
                .map(o -> new Objeto(o.key().substring(destino.length() + 1), o.lastModified(), o.size())).toList();
        var nomes = antigas.stream().map(Objeto::nome).collect(Collectors.toSet());
        var usados = referenciados(nomes);
        return new Pagina(true, antigas.stream().filter(o -> !usados.contains(o.nome())).toList(), pagina.nextContinuationToken());
    }

    public void excluir(String destino, String nome) {
        validarDestino(destino);
        if (!nomeGerenciado(nome)) throw new ValidationException("nome", "Nome de mídia pública inválido.");
        String chave = destino + "/" + nome;
        var metadados = storage.metadadosImagem(chave);
        if (metadados == null) return;
        if (metadados.lastModified() == null || metadados.lastModified().isAfter(limiteCarencia()) || metadados.eTag() == null) {
            throw new ConflitoNegocioException("O arquivo é recente ou sua versão não pôde ser confirmada.");
        }
        reservar(chave, nome);
        storage.excluirImagem(chave, metadados.eTag());
    }

    private Instant limiteCarencia() {
        if (carencia.isNegative() || carencia.isZero()) throw new IllegalStateException("Período de segurança inválido.");
        return Instant.now().minus(carencia);
    }

    private static void validarDestino(String destino) {
        if (destino == null || !DESTINOS.contains(destino)) throw new ValidationException("destino", "Selecione uma pasta pública.");
    }

    @Transactional
    Set<String> referenciados(Set<String> nomes) {
        if (nomes.isEmpty()) return Set.of();
        try (var urls = imagens.urlsEmUso()) {
            return urls.flatMap(url -> nomeEmReferencia(url).stream()).filter(nomes::contains).collect(Collectors.toSet());
        }
    }

    @Transactional(Transactional.TxType.REQUIRES_NEW)
    void reservar(String chave, String nome) {
        imagens.bloquearExclusao();
        if (!referenciados(Set.of(nome)).isEmpty()) throw new ConflitoNegocioException("A imagem está em uso.");
        imagens.reservar(chave);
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
