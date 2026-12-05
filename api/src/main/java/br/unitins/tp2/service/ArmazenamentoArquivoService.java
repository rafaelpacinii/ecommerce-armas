package br.unitins.tp2.service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Set;
import java.util.UUID;
import br.unitins.tp2.dto.OperacoesDTOs.UploadArquivoResponseDTO;
import br.unitins.tp2.exception.ResourceNotFoundException;
import br.unitins.tp2.exception.ValidationException;
import jakarta.enterprise.context.ApplicationScoped;
import org.eclipse.microprofile.config.inject.ConfigProperty;

@ApplicationScoped
public class ArmazenamentoArquivoService {
    private static final long MAX_BYTES = 8L * 1024L * 1024L; // 8 MiB
    private static final Set<String> DESTINOS_VALIDOS = Set.of("armas", "marcas", "documentos");

    @ConfigProperty(name = "uploads.diretorio", defaultValue = "./target/uploads")
    String uploadsDiretorio;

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
        String nomeGerado = UUID.randomUUID() + "." + formato.extensao();
        Path pasta = Path.of(uploadsDiretorio).resolve(destino).normalize();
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

        String chave = destino + "/" + nomeGerado;
        String urlRelativa = "/arquivos/" + chave;
        return new UploadArquivoResponseDTO(chave, urlRelativa,
                nomeOriginal == null ? nomeGerado : nomeOriginal, formato.mimeType(), bytes.length);
    }

    public ArquivoCarregado carregarArquivoLocal(String destino, String nome) {
        if (destino == null || !DESTINOS_VALIDOS.contains(destino)
                || nome == null || !nome.matches("^[a-zA-Z0-9._-]+$")) {
            throw new ResourceNotFoundException("Arquivo não encontrado.");
        }
        Path pasta = Path.of(uploadsDiretorio).resolve(destino).normalize();
        Path arquivo = pasta.resolve(nome).normalize();
        if (!arquivo.startsWith(pasta) || !Files.isRegularFile(arquivo)) {
            throw new ResourceNotFoundException("Arquivo não encontrado.");
        }
        try {
            byte[] bytes = Files.readAllBytes(arquivo);
            FormatoDetectado fmt = detectarMagicBytes(bytes, true);
            return new ArquivoCarregado(bytes, fmt.mimeType(), nome);
        } catch (IOException e) {
            throw new ResourceNotFoundException("Não foi possível ler o arquivo solicitado.");
        }
    }

    public record ArquivoCarregado(byte[] bytes, String mimeType, String nome) {}
    private record FormatoDetectado(String extensao, String mimeType) {}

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
                        ? "Formato binário não suportado. Envie PNG, JPEG, WEBP ou PDF válido."
                        : "Formato de imagem não suportado. Envie PNG, JPEG ou WEBP válido.");
    }
}
