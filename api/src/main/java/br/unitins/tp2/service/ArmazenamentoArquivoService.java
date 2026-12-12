package br.unitins.tp2.service;

import java.io.IOException;
import java.net.URI;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.util.Optional;
import jakarta.ws.rs.ServiceUnavailableException;
import software.amazon.awssdk.core.exception.SdkException;
import software.amazon.awssdk.services.s3.model.HeadObjectResponse;
import software.amazon.awssdk.services.s3.model.ListObjectsV2Response;
import java.util.Set;
import java.util.UUID;
import br.unitins.tp2.dto.OperacoesDTOs.UploadArquivoResponseDTO;
import br.unitins.tp2.exception.ResourceNotFoundException;
import br.unitins.tp2.exception.ValidationException;
import br.unitins.tp2.model.PermissaoAdministrativa;
import br.unitins.tp2.repository.PedidoRepository;
import jakarta.annotation.PreDestroy;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Status;
import jakarta.transaction.Synchronization;
import jakarta.transaction.TransactionSynchronizationRegistry;
import jakarta.transaction.Transactional;
import org.eclipse.microprofile.config.inject.ConfigProperty;
import software.amazon.awssdk.auth.credentials.AwsBasicCredentials;
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider;
import software.amazon.awssdk.core.ResponseBytes;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.http.urlconnection.UrlConnectionHttpClient;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.S3Configuration;
import software.amazon.awssdk.services.s3.model.BucketAlreadyExistsException;
import software.amazon.awssdk.services.s3.model.BucketAlreadyOwnedByYouException;
import software.amazon.awssdk.services.s3.model.CreateBucketRequest;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.model.GetObjectResponse;
import software.amazon.awssdk.services.s3.model.HeadBucketRequest;
import software.amazon.awssdk.services.s3.model.NoSuchBucketException;
import software.amazon.awssdk.services.s3.model.NoSuchKeyException;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.model.S3Exception;

@ApplicationScoped
public class ArmazenamentoArquivoService {
    private static final long MAX_BYTES = 8L * 1024L * 1024L; // 8 MiB
    private static final Set<String> DESTINOS_VALIDOS = Set.of("armas", "marcas", "documentos");

    @ConfigProperty(name = "uploads.diretorio", defaultValue = "./target/uploads")
    String uploadsDiretorio;

    @ConfigProperty(name = "storage.r2.enabled", defaultValue = "false")
    boolean r2Enabled;

    @ConfigProperty(name = "storage.r2.endpoint")
    Optional<String> r2Endpoint = Optional.empty();

    @ConfigProperty(name = "storage.r2.bucket")
    Optional<String> r2Bucket = Optional.empty();

    @ConfigProperty(name = "storage.r2.access-key-id")
    Optional<String> r2AccessKeyId = Optional.empty();

    @ConfigProperty(name = "storage.r2.secret-access-key")
    Optional<String> r2SecretAccessKey = Optional.empty();

    @ConfigProperty(name = "storage.r2.public-url")
    Optional<String> r2PublicUrl = Optional.empty();

    @ConfigProperty(name = "catalogo.imagens.diretorio", defaultValue = "../web/public/images/armas")
    String imagensDiretorio;

    private static boolean fotoDoCatalogo(String nome) {
        return nome.matches("[a-zA-Z0-9_-]{1,128}\\.(jpg|png|webp)") && !ImagemPublicaService.nomeGerenciado(nome);
    }

    private boolean usaMinioLocal() {
        return r2Enabled && r2Endpoint.map(String::strip).map(v -> v.replaceAll("/+$", ""))
                .filter("http://minio:9000"::equals).isPresent();
    }

    @io.quarkus.runtime.Startup
    void sincronizarCatalogoLocal() {
        if (!usaMinioLocal()) return;
        if (!usaArmazenamentoS3()) throw new IllegalStateException("Incomplete MinIO configuration.");
        try (var arquivos = Files.list(Path.of(imagensDiretorio))) {
            for (Path arquivo : arquivos.toList()) {
                String nome = arquivo.getFileName().toString();
                if (!fotoDoCatalogo(nome)) continue;
                String chave = "armas/" + nome;
                if (metadadosImagem(chave) != null) continue;
                var foto = fotoEmpacotada(nome);
                try {
                    obterS3Client().putObject(r -> r.bucket(r2Bucket.orElseThrow().strip()).key(chave)
                            .ifNoneMatch("*").contentType(foto.mimeType()), RequestBody.fromBytes(foto.bytes()));
                } catch (S3Exception ex) {
                    if (ex.statusCode() != 412) throw new ServiceUnavailableException();
                }
            }
        } catch (IOException | SdkException ex) {
            throw new ServiceUnavailableException();
        }
    }

    private volatile S3Client s3Client;
    private volatile boolean bucketVerificado;

    public boolean usaArmazenamentoS3() {
        return r2Enabled
                && r2Endpoint != null && r2Endpoint.isPresent() && !r2Endpoint.get().isBlank()
                && r2Bucket != null && r2Bucket.isPresent() && !r2Bucket.get().isBlank()
                && r2AccessKeyId != null && r2AccessKeyId.isPresent() && !r2AccessKeyId.get().isBlank()
                && r2SecretAccessKey != null && r2SecretAccessKey.isPresent() && !r2SecretAccessKey.get().isBlank();
    }

    private S3Client obterS3Client() {
        if (s3Client == null) {
            synchronized (this) {
                if (s3Client == null) {
                    s3Client = S3Client.builder()
                            .httpClientBuilder(UrlConnectionHttpClient.builder())
                            .overrideConfiguration(c -> c.apiCallTimeout(Duration.ofSeconds(15)).apiCallAttemptTimeout(Duration.ofSeconds(6)))
                            .endpointOverride(URI.create(r2Endpoint.get().strip()))
                            .region(Region.US_EAST_1)
                            .credentialsProvider(StaticCredentialsProvider.create(
                                    AwsBasicCredentials.create(
                                            r2AccessKeyId.get().strip(),
                                            r2SecretAccessKey.get().strip())))
                            .serviceConfiguration(S3Configuration.builder()
                                    .pathStyleAccessEnabled(true)
                                    .build())
                            .build();
                }
            }
        }
        return s3Client;
    }

    private void garantirBucketExiste(S3Client client, String bucket) {
        if (bucketVerificado) {
            return;
        }
        synchronized (this) {
            if (bucketVerificado) {
                return;
            }
            try {
                client.headBucket(HeadBucketRequest.builder().bucket(bucket).build());
            } catch (NoSuchBucketException e) {
                criarBucketSeguro(client, bucket);
            } catch (S3Exception e) {
                if (e.statusCode() == 404) {
                    criarBucketSeguro(client, bucket);
                } else {
                    throw e;
                }
            }
            bucketVerificado = true;
        }
    }

    private void criarBucketSeguro(S3Client client, String bucket) {
        try {
            client.createBucket(CreateBucketRequest.builder().bucket(bucket).build());
        } catch (BucketAlreadyOwnedByYouException | BucketAlreadyExistsException ignored) {
            // Bucket created concurrently
        }
    }

    @PreDestroy
    void encerrar() {
        if (s3Client != null) {
            s3Client.close();
            s3Client = null;
        }
    }

    @Inject AuthService auth;
    @Inject PedidoRepository pedidos;
    @Inject TransactionSynchronizationRegistry transacao;

    @Transactional
    public UploadArquivoResponseDTO receber(String destino, Long pedidoId, String nome, byte[] bytes) {
        if (!"documentos".equals(destino)) {
            auth.exigir("marcas".equals(destino) ? PermissaoAdministrativa.TABELAS_REFERENCIA
                    : PermissaoAdministrativa.CATALOGO_ARMAS);
            return salvarArquivoValidado(destino, nome, bytes);
        }
        var usuario = auth.obterUsuarioAutenticado();
        if (pedidoId == null || pedidos.count("id = ?1 and cliente.id = ?2", pedidoId, usuario.getPessoa().getId()) != 1) {
            throw new ResourceNotFoundException("Pedido não encontrado.");
        }
        var salvo = salvarArquivoValidado(destino, nome, bytes);
        Path arquivo = Path.of(uploadsDiretorio).resolve(salvo.chave());
        transacao.registerInterposedSynchronization(new Synchronization() {
            public void beforeCompletion() {}

            public void afterCompletion(int status) {
                if (status != Status.STATUS_ROLLEDBACK) return;
                try {
                    Files.deleteIfExists(arquivo);
                } catch (IOException ex) {
                    org.jboss.logging.Logger.getLogger(ArmazenamentoArquivoService.class)
                            .warn("Rollback left an unreferenced private upload on disk.", ex);
                }
            }
        });
        pedidos.getEntityManager().createNativeQuery("""
                INSERT INTO anexo_privado(chave,pedido_id,usuario_id) VALUES (:chave,:pedido,:usuario)
                """).setParameter("chave", salvo.url()).setParameter("pedido",pedidoId)
                .setParameter("usuario",usuario.getId()).executeUpdate();
        return salvo;
    }

    public boolean pertenceAoPedido(Long pedido, String referencia) {
        return referencia != null && !pedidos.getEntityManager().createNativeQuery("""
                SELECT 1 FROM anexo_privado a JOIN pedido p ON p.id=a.pedido_id
                JOIN usuario u ON u.id=a.usuario_id AND u.pessoa_id=p.cliente_id
                WHERE a.pedido_id=:pedido AND a.chave=:chave
                """).setParameter("pedido",pedido).setParameter("chave",referencia).getResultList().isEmpty();
    }

    public String confirmarVinculo(Long pedido, String referencia) {
        if (!pertenceAoPedido(pedido, referencia)) {
            throw new ValidationException("arquivo","Envie um arquivo válido para este pedido.");
        }
        return referencia;
    }

    public UploadArquivoResponseDTO salvarArquivoValidado(String destino, String nomeOriginal, byte[] bytes) {
        if (destino == null || !DESTINOS_VALIDOS.contains(destino)) {
            throw new ValidationException("destino", "Destino inválido. Use 'armas', 'marcas' ou 'documentos'.");
        }
        if (bytes == null || bytes.length == 0) {
            throw new ValidationException("arquivo", "O arquivo enviado está vazio.");
        }
        if (bytes.length > MAX_BYTES) {
            throw new ValidationException("arquivo", "O arquivo excede o limite máximo de 8 MiB.");
        }

        FormatoDetectado formato = detectarMagicBytes(bytes, destino.equals("documentos"));
        if ("documentos".equals(destino)) validarDocumento(bytes, formato);
        String nomeGerado = UUID.randomUUID() + "." + formato.extensao();
        String chave = destino + "/" + nomeGerado;

        if (!"documentos".equals(destino) && r2Enabled && !usaArmazenamentoS3()) {
            throw new ServiceUnavailableException();
        }
        if (!"documentos".equals(destino) && usaArmazenamentoS3()) {
            try {
                String bucket = r2Bucket.get().strip();
                S3Client client = obterS3Client();
                garantirBucketExiste(client, bucket);
                client.putObject(
                        PutObjectRequest.builder()
                                .bucket(bucket)
                                .key(chave)
                                .contentType(formato.mimeType())
                                .build(),
                        RequestBody.fromBytes(bytes));
            } catch (SdkException e) {
                throw new ServiceUnavailableException();
            }
        } else {
            Path pasta = pastaUploads(destino);
            Path destinoFinal = pasta.resolve(nomeGerado).normalize();
            if (!destinoFinal.startsWith(pasta)) {
                throw new ValidationException("arquivo", "Caminho de armazenamento inválido.");
            }
            try {
                Files.createDirectories(pasta);
                Files.write(destinoFinal, bytes);
            } catch (IOException e) {
                throw new IllegalStateException("Falha ao gravar arquivo no volume persistente.", e);
            }
        }

        String urlRelativa = "/arquivos/" + chave;
        if (usaArmazenamentoS3() && !"documentos".equals(destino)
                && r2PublicUrl != null && r2PublicUrl.isPresent() && !r2PublicUrl.get().isBlank()) {
            String base = r2PublicUrl.get().strip().replaceAll("/+$", "");
            urlRelativa = base + "/" + chave;
        }

        return new UploadArquivoResponseDTO(chave, urlRelativa,
                nomeOriginal == null ? nomeGerado : nomeOriginal, formato.mimeType(), bytes.length);
    }

    ArquivoCarregado originalPublico(String url) {
        if (url != null && url.matches("/images/armas/[a-zA-Z0-9_-]{1,128}\\.(jpg|png|webp)")) {
            String nome = url.substring("/images/armas/".length());
            return carregarArquivoLocal("armas", nome);
        }
        String base = r2PublicUrl.map(v -> v.strip().replaceAll("/+$", "") + "/").orElse(null);
        String chave;
        if (url != null && url.startsWith("/arquivos/")) chave = url.substring("/arquivos/".length());
        else if (url != null && url.startsWith("/api/arquivos/")) chave = url.substring("/api/arquivos/".length());
        else if (base != null && url != null && url.startsWith(base)) chave = url.substring(base.length());
        else throw new ResourceNotFoundException("Original indisponível.");
        String[] partes = chave.split("/", -1);
        if (partes.length != 2 || !Set.of("armas", "marcas").contains(partes[0]) || !ImagemPublicaService.nomeGerenciado(partes[1]))
            throw new ResourceNotFoundException("Original indisponível.");
        return carregarArquivoLocal(partes[0], partes[1]);
    }

    private ArquivoCarregado fotoEmpacotada(String nome) {
        Path arquivo = Path.of(imagensDiretorio).resolve(nome);
        try {
            if (!Files.isRegularFile(arquivo, java.nio.file.LinkOption.NOFOLLOW_LINKS) || Files.size(arquivo) > MAX_BYTES)
                throw new ResourceNotFoundException("Original indisponível.");
            byte[] bytes = Files.readAllBytes(arquivo);
            return new ArquivoCarregado(bytes, detectarMagicBytes(bytes, false).mimeType(), nome);
        } catch (IOException ex) {
            throw new ResourceNotFoundException("Original indisponível.");
        }
    }

    Path pastaUploads(String destino) {
        return Path.of(uploadsDiretorio).resolve(destino).normalize();
    }

    ListObjectsV2Response listarImagens(String destino, String cursor, int size) {
        try {
            return obterS3Client().listObjectsV2(r -> r.bucket(r2Bucket.orElseThrow().strip()).prefix(destino + "/")
                    .continuationToken(cursor).maxKeys(size));
        } catch (SdkException ex) {
            throw new ServiceUnavailableException();
        }
    }

    HeadObjectResponse metadadosImagem(String chave) {
        if (!usaArmazenamentoS3()) throw new ServiceUnavailableException();
        try {
            return obterS3Client().headObject(r -> r.bucket(r2Bucket.orElseThrow().strip()).key(chave));
        } catch (S3Exception ex) {
            if (ex.statusCode() == 404) return null;
            throw new ServiceUnavailableException();
        } catch (SdkException ex) {
            throw new ServiceUnavailableException();
        }
    }

    void excluirImagem(String chave, String etag) {
        try {
            obterS3Client().deleteObject(r -> r.bucket(r2Bucket.orElseThrow().strip()).key(chave).ifMatch(etag));
        } catch (S3Exception ex) {
            if (ex.statusCode() == 404) return;
            if (ex.statusCode() == 412) throw new br.unitins.tp2.exception.ConflitoNegocioException("O objeto mudou. Recarregue a lista.");
            throw new ServiceUnavailableException();
        } catch (SdkException ex) {
            throw new ServiceUnavailableException();
        }
    }

    public ArquivoCarregado carregarArquivoLocal(String destino, String nome) {
        if (destino == null || !DESTINOS_VALIDOS.contains(destino)
                || nome == null || !nome.matches("^[a-zA-Z0-9._-]+$")) {
            throw new ResourceNotFoundException("Arquivo não encontrado.");
        }

        if (!"documentos".equals(destino) && r2Enabled && !usaArmazenamentoS3()) {
            throw new ServiceUnavailableException();
        }
        boolean empacotada = "armas".equals(destino) && fotoDoCatalogo(nome);
        if (empacotada && !usaMinioLocal()) {
            return fotoEmpacotada(nome);
        }
        if (!"documentos".equals(destino) && usaArmazenamentoS3()) {
            String chave = destino + "/" + nome;
            try {
                ResponseBytes<GetObjectResponse> obj = obterS3Client().getObjectAsBytes(
                        GetObjectRequest.builder()
                                .bucket(r2Bucket.get().strip())
                                .key(chave)
                                .build());
                byte[] bytes = obj.asByteArray();
                FormatoDetectado fmt = detectarMagicBytes(bytes, "documentos".equals(destino));
                return new ArquivoCarregado(bytes, fmt.mimeType(), nome);
            } catch (NoSuchKeyException e) {
                throw new ResourceNotFoundException("Arquivo não encontrado no storage S3/MinIO.");
            } catch (S3Exception e) {
                if (e.statusCode() == 404) {
                    throw new ResourceNotFoundException("Arquivo não encontrado no storage S3/MinIO.");
                }
                throw new ServiceUnavailableException();
            } catch (SdkException ex) {
                throw new ServiceUnavailableException();
            }
        }

        Path pasta = pastaUploads(destino);
        Path arquivo = pasta.resolve(nome).normalize();
        if (!arquivo.startsWith(pasta) || !Files.isRegularFile(arquivo)) {
            throw new ResourceNotFoundException("Arquivo não encontrado.");
        }
        try {
            byte[] bytes = Files.readAllBytes(arquivo);
            FormatoDetectado fmt = detectarMagicBytes(bytes, "documentos".equals(destino));
            return new ArquivoCarregado(bytes, fmt.mimeType(), nome);
        } catch (IOException e) {
            throw new ResourceNotFoundException("Não foi possível ler o arquivo solicitado.");
        }
    }

    public ArquivoCarregado carregarDocumentoPrivadoPorUrlOuChave(String urlOuChave) {
        if (urlOuChave == null || urlOuChave.isBlank()) {
            throw new ResourceNotFoundException("Documento não possui arquivo anexado.");
        }
        String limpo = urlOuChave.strip();
        if (limpo.startsWith("/api/arquivos/")) {
            limpo = limpo.substring("/api/arquivos/".length());
        } else if (limpo.startsWith("/arquivos/")) {
            limpo = limpo.substring("/arquivos/".length());
        }
        String[] partes = limpo.split("/", 2);
        if (partes.length != 2 || !"documentos".equals(partes[0])) {
            throw new ResourceNotFoundException("Chave de documento de compliance inválida.");
        }
        return carregarArquivoLocal(partes[0], partes[1]);
    }

    public record ArquivoCarregado(byte[] bytes, String mimeType, String nome) {}
    private record FormatoDetectado(String extensao, String mimeType) {}

    private void validarDocumento(byte[] bytes, FormatoDetectado formato) {
        try {
            if ("pdf".equals(formato.extensao())) {
                try (var input = new org.apache.pdfbox.io.RandomAccessReadBuffer(bytes);
                     var doc = new org.apache.pdfbox.pdfparser.PDFParser(input).parse(false)) {
                    if (doc.isEncrypted() || doc.getNumberOfPages() < 1) throw new IOException();
                }
            } else {
                if ("webp".equals(formato.extensao())) throw new IOException();
                if ("jpg".equals(formato.extensao())
                        && (bytes[bytes.length - 2] != (byte) 0xff || bytes[bytes.length - 1] != (byte) 0xd9)) {
                    throw new IOException();
                }
                // A PNG ends with a zero-length IEND chunk and its fixed CRC.
                if ("png".equals(formato.extensao()) && (bytes.length < 12
                        || java.nio.ByteBuffer.wrap(bytes, bytes.length - 12, 12).getLong() != 0x49454e44L
                        || java.nio.ByteBuffer.wrap(bytes, bytes.length - 4, 4).getInt() != 0xae426082)) {
                    throw new IOException();
                }
                try (var input = new javax.imageio.stream.MemoryCacheImageInputStream(new java.io.ByteArrayInputStream(bytes))) {
                    var readers = javax.imageio.ImageIO.getImageReaders(input);
                    if (!readers.hasNext()) throw new IOException();
                    var reader = readers.next();
                    try {
                        reader.setInput(input);
                        if ((long) reader.getWidth(0) * reader.getHeight(0) > 16_000_000) throw new IOException();
                        reader.read(0);
                    } finally { reader.dispose(); }
                }
            }
        } catch (IOException | RuntimeException ex) {
            throw new ValidationException("arquivo", "Envie um documento legível e íntegro em PDF, PNG ou JPEG.");
        }
    }

    private FormatoDetectado detectarMagicBytes(byte[] b, boolean permitirPdf) {
        if (b.length >= 8 && (b[0] & 0xFF) == 0x89 && b[1] == 0x50 && b[2] == 0x4E && b[3] == 0x47) {
            return new FormatoDetectado("png", "image/png");
        }
        if (b.length >= 3 && (b[0] & 0xFF) == 0xFF && (b[1] & 0xFF) == 0xD8 && (b[2] & 0xFF) == 0xFF) {
            return new FormatoDetectado("jpg", "image/jpeg");
        }
        if (b.length >= 12 && b[0] == 'R' && b[1] == 'I' && b[2] == 'F' && b[3] == 'F'
                && b[8] == 'W' && b[9] == 'E' && b[10] == 'B' && b[11] == 'P') {
            return new FormatoDetectado("webp", "image/webp");
        }
        if (permitirPdf && b.length >= 5 && b[0] == '%' && b[1] == 'P' && b[2] == 'D' && b[3] == 'F' && b[4] == '-') {
            return new FormatoDetectado("pdf", "application/pdf");
        }
        throw new ValidationException("arquivo",
                permitirPdf
                        ? "Formato binário não suportado. Envie um documento PNG, JPEG ou PDF válido."
                        : "Formato de imagem não suportado. Envie PNG, JPEG ou WEBP válido.");
    }
}
