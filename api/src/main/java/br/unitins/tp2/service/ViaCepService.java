package br.unitins.tp2.service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.Locale;
import java.util.Optional;
import br.unitins.tp2.dto.OperacoesDTOs.CepConsultaResponseDTO;
import br.unitins.tp2.model.Estado;
import br.unitins.tp2.model.Municipio;
import br.unitins.tp2.repository.EstadoRepository;
import br.unitins.tp2.repository.MunicipioRepository;
import br.unitins.tp2.validation.ValidadorDocumentoLegal;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import org.eclipse.microprofile.config.inject.ConfigProperty;

@ApplicationScoped
public class ViaCepService {

    @Inject EstadoRepository estadoRepository;
    @Inject MunicipioRepository municipioRepository;
    @Inject ValidadorDocumentoLegal validador;
    @Inject ObjectMapper objectMapper;

    @ConfigProperty(name = "viacep.enabled", defaultValue = "true")
    boolean viaCepEnabled;

    @ConfigProperty(name = "viacep.base-url", defaultValue = "https://viacep.com.br/ws")
    String viaCepBaseUrl;

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(3))
            .followRedirects(HttpClient.Redirect.NORMAL)
            .build();

    @Transactional
    public CepConsultaResponseDTO consultarCep(String cepBruto) {
        String cep = validador.normalizarEValidarCep(cepBruto);
        if (!viaCepEnabled) {
            return indisponivel(cep, "Consulta automática ViaCEP desativada neste ambiente. Preencha o endereço manualmente.");
        }

        try {
            String base = viaCepBaseUrl.strip().replaceAll("/+$", "");
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(base + "/" + cep + "/json/"))
                    .timeout(Duration.ofSeconds(4))
                    .header("Accept", "application/json")
                    .header("User-Agent", "ArsenalLegal-EcommerceArmas/1.0")
                    .GET()
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() != 200 || response.body() == null || response.body().isBlank()) {
                return indisponivel(cep, "Serviço ViaCEP temporariamente indisponível (HTTP " + response.statusCode()
                        + "). Preencha os dados do endereço manualmente.");
            }

            JsonNode root = objectMapper.readTree(response.body());
            if (root.path("erro").asBoolean(false) || "true".equalsIgnoreCase(root.path("erro").asText(""))) {
                return new CepConsultaResponseDTO(
                        cep, false, true, true,
                        null, null, null, null, null, null, null,
                        "CEP não encontrado na base ViaCEP. Você pode preencher o endereço manualmente.");
            }

            String logradouro = textoOuNull(root.path("logradouro").asText(null));
            String complemento = textoOuNull(root.path("complemento").asText(null));
            String bairro = textoOuNull(root.path("bairro").asText(null));
            String localidade = textoOuNull(root.path("localidade").asText(null));
            String uf = textoOuNull(root.path("uf").asText(null));
            String ibge = textoOuNull(root.path("ibge").asText(null));

            Municipio mun = garantirMunicipio(ibge, uf, localidade);
            Long municipioId = mun != null ? mun.getId() : null;
            String ibgeFinal = mun != null ? mun.getCodigoIbge() : ibge;
            String ufFinal = mun != null ? mun.getEstado().getSigla() : (uf != null ? uf.toUpperCase(Locale.ROOT) : null);
            String nomeFinal = mun != null ? mun.getNome() : localidade;

            return new CepConsultaResponseDTO(
                    cep, true, true, true,
                    logradouro, complemento, bairro, nomeFinal, ufFinal, ibgeFinal, municipioId,
                    "Endereço preenchido via ViaCEP.");
        } catch (Exception e) {
            return indisponivel(cep,
                    "Serviço ViaCEP temporariamente indisponível. Preencha os dados do endereço manualmente.");
        }
    }

    private Municipio garantirMunicipio(String codigoIbge, String uf, String localidade) {
        if (codigoIbge != null && codigoIbge.matches("^\\d{7}$")) {
            Optional<Municipio> existente = municipioRepository.find("codigoIbge = ?1", codigoIbge).firstResultOptional();
            if (existente.isPresent()) {
                return existente.get();
            }
            if (uf != null && localidade != null) {
                Optional<Estado> estadoOpt = estadoRepository.find("UPPER(sigla) = UPPER(?1)", uf).firstResultOptional();
                if (estadoOpt.isPresent()) {
                    Municipio novo = new Municipio();
                    novo.setEstado(estadoOpt.get());
                    novo.setNome(localidade);
                    novo.setCodigoIbge(codigoIbge);
                    municipioRepository.persist(novo);
                    return novo;
                }
            }
        }
        if (uf != null && localidade != null) {
            return municipioRepository
                    .find("UPPER(estado.sigla) = UPPER(?1) AND LOWER(nome) = LOWER(?2)", uf, localidade)
                    .firstResultOptional()
                    .orElse(null);
        }
        return null;
    }

    private CepConsultaResponseDTO indisponivel(String cep, String msg) {
        return new CepConsultaResponseDTO(
                cep, false, false, true,
                null, null, null, null, null, null, null, msg);
    }

    private String textoOuNull(String s) {
        if (s == null || s.isBlank()) {
            return null;
        }
        return s.strip();
    }
}
