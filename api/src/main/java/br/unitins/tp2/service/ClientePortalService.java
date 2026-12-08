package br.unitins.tp2.service;

import java.time.LocalDate;
import java.util.List;
import java.util.Locale;
import br.unitins.tp2.dto.CatalogoDTOs.ArmaResponseDTO;
import br.unitins.tp2.dto.OperacoesDTOs.*;
import br.unitins.tp2.exception.ConflitoNegocioException;
import br.unitins.tp2.exception.ResourceNotFoundException;
import br.unitins.tp2.exception.ValidationException;
import br.unitins.tp2.mapper.ResponseMappers;
import br.unitins.tp2.model.*;
import br.unitins.tp2.repository.*;
import br.unitins.tp2.validation.ValidadorDocumentoLegal;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;

@ApplicationScoped
public class ClientePortalService {

    @Inject AuthService authService;
    @Inject EstadoRepository estadoRepository;
    @Inject MunicipioRepository municipioRepository;
    @Inject CredencialHabilitacaoRepository credencialRepository;
    @Inject EnderecoRepository enderecoRepository;
    @Inject ArmaRepository armaRepository;
    @Inject DesejoRepository desejoRepository;
    @Inject ValidadorDocumentoLegal validador;

    public List<EstadoResponseDTO> listarEstados() {
        return estadoRepository.find("ORDER BY sigla ASC").list().stream()
                .map(ResponseMappers::toEstado).toList();
    }

    public List<MunicipioResponseDTO> listarMunicipiosPorUf(String uf) {
        return municipioRepository.find("UPPER(estado.sigla) = UPPER(?1) ORDER BY nome ASC", uf)
                .list().stream().map(ResponseMappers::toMunicipio).toList();
    }

    public ClienteResponseDTO obterMeuPerfil() {
        return ResponseMappers.toCliente(authService.obterClienteAutenticado());
    }

    public List<CredencialResponseDTO> listarMinhasCredenciais() {
        Cliente cliente = authService.obterClienteAutenticado();
        return credencialRepository.find("cliente.id = ?1 ORDER BY principal DESC, id DESC", cliente.getId())
                .list().stream().map(ResponseMappers::toCredencial).toList();
    }

    public List<EnderecoResponseDTO> listarMeusEnderecos() {
        Cliente cliente = authService.obterClienteAutenticado();
        return enderecoRepository.find("cliente.id = ?1 ORDER BY principal DESC, id DESC", cliente.getId())
                .list().stream().map(ResponseMappers::toEndereco).toList();
    }

    @Transactional
    public ClienteResponseDTO atualizarMeuPerfil(ClientePerfilDTO dto) {
        Cliente cliente = authService.obterClienteAutenticado();
        if (!java.util.Objects.equals(cliente.getDataNascimento(), dto.dataNascimento())
                || cliente.getCategoriaAdquirente() != CategoriaAdquirente.valueOf(dto.categoriaAdquirenteId())
                || !cliente.getNomeCompleto().equals(dto.nomeCompleto().strip())) {
            cliente.getCredenciais().forEach(c -> c.setStatusValidacao(StatusValidacaoDocumento.EM_ANALISE));
        }
        cliente.setNomeCompleto(dto.nomeCompleto().strip());
        cliente.setRgNumero(dto.rgNumero());
        cliente.setRgOrgaoExpedidor(dto.rgOrgaoExpedidor());
        if (dto.rgUfSigla() != null && !dto.rgUfSigla().isBlank()) {
            Estado uf = estadoRepository.find("UPPER(sigla) = UPPER(?1)", dto.rgUfSigla().strip())
                    .firstResultOptional()
                    .orElseThrow(() -> new ValidationException("rgUfSigla", "UF do RG inválida."));
            cliente.setRgUf(uf);
        }
        cliente.setDataNascimento(dto.dataNascimento());
        cliente.setNomeMae(dto.nomeMae());
        cliente.setOcupacaoLicita(dto.ocupacaoLicita());
        cliente.setCategoriaAdquirente(CategoriaAdquirente.valueOf(dto.categoriaAdquirenteId()));

        if (!cliente.possuiIdadeMinimaLegal(LocalDate.now())) {
            throw new ValidationException("dataNascimento", "Idade mínima legal para aquisição de arma não atendida.");
        }

        if (dto.telefones() != null) {
            cliente.getTelefones().clear();
            boolean algumPrincipal = false;
            for (TelefoneDTO tDto : dto.telefones()) {
                TelefonePessoa tp = new TelefonePessoa();
                tp.setPessoa(cliente);
                tp.setDdd(tDto.ddd().replaceAll("\\D", ""));
                tp.setNumero(tDto.numero().replaceAll("\\D", ""));
                tp.setTipoTelefone(TipoTelefone.valueOf(tDto.tipoTelefoneId()));
                boolean princ = Boolean.TRUE.equals(tDto.principal()) && !algumPrincipal;
                tp.setPrincipal(princ);
                if (princ) algumPrincipal = true;
                cliente.getTelefones().add(tp);
            }
            if (!cliente.getTelefones().isEmpty() && !algumPrincipal) {
                cliente.getTelefones().get(0).setPrincipal(true);
            }
        }
        return ResponseMappers.toCliente(cliente);
    }

    @Transactional
    public CredencialResponseDTO adicionarCredencial(CredencialDTO dto) {
        Cliente cliente = authService.obterClienteAutenticado();
        String numeroNorm = validador.validarFormatoCredencialCrOuFuncional(dto.numeroCredencial());
        if (dto.dataValidade() != null && dto.dataValidade().isBefore(LocalDate.now())) {
            throw new ValidationException("dataValidade", "A credencial informada já está vencida.");
        }
        if (Boolean.TRUE.equals(dto.principal())) {
            cliente.getCredenciais().forEach(c -> c.setPrincipal(false));
        }
        CredencialHabilitacao cred = new CredencialHabilitacao();
        cred.setCliente(cliente);
        cred.setTipoCredencial(TipoCredencialHabilitacao.valueOf(dto.tipoCredencialId()));
        cred.setNumeroCredencial(numeroNorm);
        cred.setOrgaoEmissor(OrgaoRegulador.valueOf(dto.orgaoEmissorId()));
        cred.setUfOuRegiaoMilitar(dto.ufOuRegiaoMilitar().strip().toUpperCase(Locale.ROOT));
        cred.setDataEmissao(dto.dataEmissao());
        cred.setDataValidade(dto.dataValidade());
        cred.setPossuiDeclaracaoSegurancaAcervo(dto.possuiDeclaracaoSegurancaAcervo());
        cred.setPrincipal(Boolean.TRUE.equals(dto.principal()) || cliente.getCredenciais().isEmpty());
        cred.setStatusValidacao(StatusValidacaoDocumento.EM_ANALISE);
        credencialRepository.persist(cred);
        cliente.getCredenciais().add(cred);
        return ResponseMappers.toCredencial(cred);
    }

    @Transactional
    public void removerCredencial(Long id) {
        Cliente cliente = authService.obterClienteAutenticado();
        CredencialHabilitacao cred = credencialRepository.find("id = ?1 AND cliente.id = ?2", id, cliente.getId())
                .firstResultOptional()
                .orElseThrow(() -> new ResourceNotFoundException("Credencial não encontrada."));
        credencialRepository.delete(cred);
    }

    @Transactional
    public EnderecoResponseDTO criarEndereco(EnderecoDTO dto) {
        Cliente cliente = authService.obterClienteAutenticado();
        String cepNorm = validador.normalizarEValidarCep(dto.cep());
        Municipio mun = resolverOuCriarMunicipio(dto);

        boolean seraPrincipal = Boolean.TRUE.equals(dto.principal()) || cliente.getEnderecos().isEmpty();
        if (seraPrincipal) {
            cliente.getEnderecos().forEach(e -> e.setPrincipal(false));
            enderecoRepository.flush();
        }

        Endereco e = new Endereco();
        e.setCliente(cliente);
        e.setMunicipio(mun);
        e.setApelido(dto.apelido().strip());
        e.setDestinatario(dto.destinatario().strip());
        e.setCep(cepNorm);
        e.setLogradouro(dto.logradouro().strip());
        e.setNumero(dto.numero().strip());
        e.setComplemento(dto.complemento());
        e.setBairro(dto.bairro().strip());
        e.setTipoEndereco(TipoEnderecoCliente.valueOf(dto.tipoEnderecoId()));
        e.setPossuiCofreHomologado(dto.possuiCofreHomologado());
        e.setPrincipal(seraPrincipal);
        enderecoRepository.persist(e);
        cliente.getEnderecos().add(e);
        return ResponseMappers.toEndereco(e);
    }

    @Transactional
    public EnderecoResponseDTO atualizarEndereco(Long id, EnderecoDTO dto) {
        Cliente cliente = authService.obterClienteAutenticado();
        Endereco e = enderecoRepository.find("id = ?1 AND cliente.id = ?2", id, cliente.getId())
                .firstResultOptional()
                .orElseThrow(() -> new ResourceNotFoundException("Endereço não encontrado."));
        Municipio mun = resolverOuCriarMunicipio(dto);

        if (Boolean.TRUE.equals(dto.principal()) && !Boolean.TRUE.equals(e.getPrincipal())) {
            cliente.getEnderecos().forEach(outro -> outro.setPrincipal(false));
            enderecoRepository.flush();
            e.setPrincipal(true);
        }
        e.setMunicipio(mun);
        e.setApelido(dto.apelido().strip());
        e.setDestinatario(dto.destinatario().strip());
        e.setCep(validador.normalizarEValidarCep(dto.cep()));
        e.setLogradouro(dto.logradouro().strip());
        e.setNumero(dto.numero().strip());
        e.setComplemento(dto.complemento());
        e.setBairro(dto.bairro().strip());
        e.setTipoEndereco(TipoEnderecoCliente.valueOf(dto.tipoEnderecoId()));
        e.setPossuiCofreHomologado(dto.possuiCofreHomologado());
        return ResponseMappers.toEndereco(e);
    }

    private Municipio resolverOuCriarMunicipio(EnderecoDTO dto) {
        String ibge = dto.codigoIbge() == null ? null : dto.codigoIbge().strip();
        String uf = dto.uf() == null ? null : dto.uf().strip().toUpperCase(Locale.ROOT);
        String nomeCidade = dto.municipioNome() == null ? null : dto.municipioNome().strip();

        if (ibge != null && !ibge.isBlank()) {
            var existente = municipioRepository.find("codigoIbge = ?1", ibge).firstResultOptional();
            if (existente.isPresent()) {
                return existente.get();
            }
            if (uf != null && !uf.isBlank() && nomeCidade != null && !nomeCidade.isBlank() && ibge.length() <= 7) {
                Estado estado = estadoRepository.find("UPPER(sigla) = UPPER(?1)", uf)
                        .firstResultOptional()
                        .orElseThrow(() -> new ValidationException("uf", "UF informada não encontrada."));
                Municipio novo = new Municipio();
                novo.setEstado(estado);
                novo.setNome(nomeCidade);
                novo.setCodigoIbge(ibge);
                municipioRepository.persist(novo);
                return novo;
            }
            throw new ValidationException("codigoIbge", "Código IBGE de município não encontrado.");
        }

        // Manual fallback when ViaCEP is unavailable: resolve or register by UF + municipioNome
        if (uf == null || uf.isBlank() || nomeCidade == null || nomeCidade.isBlank()) {
            throw new ValidationException("municipioNome",
                    "Informe o código IBGE ou preencha UF e Município manualmente.");
        }
        Estado estado = estadoRepository.find("UPPER(sigla) = UPPER(?1)", uf)
                .firstResultOptional()
                .orElseThrow(() -> new ValidationException("uf", "UF informada é inválida."));

        var porNome = municipioRepository
                .find("estado.id = ?1 AND LOWER(nome) = LOWER(?2)", estado.getId(), nomeCidade)
                .firstResultOptional();
        if (porNome.isPresent()) {
            return porNome.get();
        }

        int baseHash = Math.abs((estado.getSigla() + ":" + nomeCidade.toLowerCase(Locale.ROOT)).hashCode()) % 1_000_000;
        String codigoManual = String.format("M%06d", baseHash);
        int tentativa = 0;
        while (municipioRepository.find("codigoIbge = ?1", codigoManual).firstResultOptional().isPresent()) {
            tentativa++;
            codigoManual = String.format("M%06d", (baseHash + tentativa) % 1_000_000);
        }

        Municipio novo = new Municipio();
        novo.setEstado(estado);
        novo.setNome(nomeCidade);
        novo.setCodigoIbge(codigoManual);
        municipioRepository.persist(novo);
        return novo;
    }

    @Transactional
    public void removerEndereco(Long id) {
        Cliente cliente = authService.obterClienteAutenticado();
        if (cliente.getEnderecos().size() <= 1) {
            throw new ConflitoNegocioException("Não é permitido excluir o único endereço de guarda salvo.");
        }
        Endereco alvo = enderecoRepository.find("id = ?1 AND cliente.id = ?2", id, cliente.getId())
                .firstResultOptional()
                .orElseThrow(() -> new ResourceNotFoundException("Endereço não encontrado."));
        boolean eraPrincipal = Boolean.TRUE.equals(alvo.getPrincipal());
        cliente.getEnderecos().remove(alvo);
        enderecoRepository.delete(alvo);
        enderecoRepository.flush();
        if (eraPrincipal && !cliente.getEnderecos().isEmpty()) {
            cliente.getEnderecos().get(0).setPrincipal(true);
        }
    }

    public List<ArmaResponseDTO> listarDesejos() {
        Cliente cliente = authService.obterClienteAutenticado();
        return desejoRepository.find("cliente.id = ?1 ORDER BY id DESC", cliente.getId())
                .list().stream().map(d -> ResponseMappers.toArma(d.getArma())).toList();
    }

    @Transactional
    public void adicionarDesejo(Long armaId) {
        Cliente cliente = authService.obterClienteAutenticado();
        if (desejoRepository.find("cliente.id = ?1 AND arma.id = ?2", cliente.getId(), armaId).firstResultOptional().isPresent()) {
            return;
        }
        Arma arma = armaRepository.findByIdOptional(armaId)
                .filter(a -> Boolean.TRUE.equals(a.getAtivo()) && Boolean.TRUE.equals(a.getMarca().getAtivo()))
                .orElseThrow(() -> new ResourceNotFoundException("Arma não disponível."));
        Desejo d = new Desejo();
        d.setCliente(cliente);
        d.setArma(arma);
        desejoRepository.persist(d);
    }

    @Transactional
    public void removerDesejo(Long armaId) {
        Cliente cliente = authService.obterClienteAutenticado();
        desejoRepository.delete("cliente.id = ?1 AND arma.id = ?2", cliente.getId(), armaId);
    }
}
