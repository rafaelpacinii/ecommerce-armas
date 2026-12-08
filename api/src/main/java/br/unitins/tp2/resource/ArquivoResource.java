package br.unitins.tp2.resource;

import java.io.IOException;
import java.nio.file.Files;
import br.unitins.tp2.exception.ValidationException;
import br.unitins.tp2.service.ArmazenamentoArquivoService;
import io.quarkus.security.Authenticated;
import jakarta.annotation.security.PermitAll;
import jakarta.inject.Inject;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.HttpHeaders;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import org.jboss.resteasy.reactive.RestForm;
import org.jboss.resteasy.reactive.multipart.FileUpload;

@Path("/arquivos")
public class ArquivoResource {

    @Inject ArmazenamentoArquivoService storageService;

    @POST
    @Path("/upload/{destino}")
    @Consumes(MediaType.MULTIPART_FORM_DATA)
    @Produces(MediaType.APPLICATION_JSON)
    @Authenticated
    public Response upload(@PathParam("destino") String destino, @QueryParam("pedidoId") Long pedidoId, @RestForm("arquivo") FileUpload arquivo) {
        if (arquivo == null || arquivo.uploadedFile() == null) {
            throw new ValidationException("arquivo", "Selecione um arquivo para envio.");
        }
        try {
            byte[] bytes = Files.readAllBytes(arquivo.uploadedFile());
            return Response.status(Response.Status.CREATED)
                    .entity(storageService.receber(destino, pedidoId, arquivo.fileName(), bytes))
                    .build();
        } catch (IOException e) {
            throw new IllegalStateException("Erro ao ler arquivo temporário enviado.", e);
        }
    }

    @GET
    @Path("/{destino}/{nome}")
    @PermitAll
    public Response baixar(@PathParam("destino") String destino, @PathParam("nome") String nome) {
        if ("documentos".equals(destino)) {
            throw new ForbiddenException("Documentos de compliance não são públicos.");
        }
        ArmazenamentoArquivoService.ArquivoCarregado arq = storageService.carregarArquivoLocal(destino, nome);
        return Response.ok(arq.bytes(), arq.mimeType())
                .header("X-Content-Type-Options", "nosniff")
                .header(HttpHeaders.CACHE_CONTROL, "public, max-age=31536000, immutable")
                .build();
    }
}
