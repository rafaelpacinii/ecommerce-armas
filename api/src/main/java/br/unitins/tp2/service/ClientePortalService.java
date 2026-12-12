package br.unitins.tp2.service;

import java.time.LocalDate;
import java.util.List;
import java.util.Locale;
import br.unitins.tp2.dto.CatalogoDTOs.ArmaResponseDTO;
import br.unitins.tp2.dto.OperacoesDTOs.*;
import br.unitins.tp2.dto.PageResponse;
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
    @Inject NotificacoesService notificacoes;

    @Inject AuthService authService;
    @Inject ClienteRepository clienteRepository;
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
        bloquearPerfil(cliente, dto.versao());
        if (!java.util.Objects.equals(cliente.getDataNascimento(), dto.dataNascimento())
                || cliente.getCategoriaAdquirente() != CategoriaAdquirente.valueOf(dto.categoriaAdquirenteId())
                || !cliente.getNomeCompleto().equals(dto.nomeCompleto().strip())) {
            cliente.getCredenciais().forEach(c -> c.setStatusValidacao(StatusValidacaoDocumento.EM_ANALISE));
            if (!cliente.getCredenciais().isEmpty()) notificacoes.registrar(
                    "CREDENCIAL_CLIENTE_ENVIADA", "Credenciais para reanálise", cliente.getId());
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

        if (dto.telefones() != null) substituirTelefones(cliente, dto.telefones());
        clienteRepository.flush();
        return ResponseMappers.toCliente(cliente);
    }

    @Transactional
    public ClienteResponseDTO atualizarMeusContatos(ContatosClienteDTO dto) {
        return salvarContatos(authService.obterClienteAutenticado(), dto);
    }

    @Transactional
    public ClienteResponseDTO atualizarContatosAdmin(Long id, ContatosClienteDTO dto) {
        return salvarContatos(clienteRepository.findByIdOptional(id)
                .orElseThrow(() -> new ResourceNotFoundException("Cliente não encontrado.")), dto);
    }

    private ClienteResponseDTO salvarContatos(Cliente cliente, ContatosClienteDTO dto) {
        bloquearPerfil(cliente, dto.versao());
        cliente.setOcupacaoLicita(dto.ocupacaoLicita());
        substituirTelefones(cliente, dto.telefones());
        clienteRepository.flush();
        return ResponseMappers.toCliente(cliente);
    }

    private void bloquearPerfil(Cliente cliente, Long versao) {
        clienteRepository.getEntityManager().refresh(cliente, jakarta.persistence.LockModeType.PESSIMISTIC_WRITE);
        if (versao != null && !versao.equals(cliente.getVersao())) {
            throw new ConflitoNegocioException("O perfil foi alterado. Recarregue os dados antes de salvar.");
        }
    }

    private void substituirTelefones(Cliente cliente, List<TelefoneDTO> telefones) {
        var novos = new java.util.ArrayList<TelefonePessoa>();
        var numeros = new java.util.HashSet<String>();
        boolean principal = false;
        for (TelefoneDTO dto : telefones) {
            String ddd = dto.ddd().replaceAll("[() -]", "");
            String numero = dto.numero().replaceAll("[ -]", "");
            if (!ddd.matches("[0-9]{2}") || !numero.matches("[0-9]{8,9}") || !numeros.add(ddd + numero)) {
                throw new ValidationException("telefones", "Revise o DDD e o número de cada telefone e remova duplicatas.");
            }
            if (dto.tipoTelefoneId() < 1 || dto.tipoTelefoneId() > 3) {
                throw new ValidationException("telefones", "Tipo de telefone inválido.");
            }
            var telefone = new TelefonePessoa();
            telefone.setPessoa(cliente);
            telefone.setDdd(ddd);
            telefone.setNumero(numero);
            telefone.setTipoTelefone(TipoTelefone.valueOf(dto.tipoTelefoneId()));
            telefone.setPrincipal(Boolean.TRUE.equals(dto.principal()) && !principal);
            principal |= telefone.getPrincipal();
            novos.add(telefone);
        }
        if (!principal && !novos.isEmpty()) novos.get(0).setPrincipal(true);
        cliente.getTelefones().clear();
        clienteRepository.flush();
        cliente.getTelefones().addAll(novos);
        // Changes on the inverse telephone collection alone do not version the parent.
        cliente.setDataAlteracao(java.time.LocalDateTime.now());
    }

    @Transactional
    public CredencialResponseDTO adicionarCredencial(CredencialDTO dto) {
        return salvarCredencial(null, dto);
    }

    @Transactional
    public CredencialResponseDTO salvarCredencial(Long id, CredencialDTO dto) {
        Cliente cliente = authService.obterClienteAutenticado();
        String numeroNorm = validador.validarFormatoCredencialCrOuFuncional(dto.numeroCredencial());
        if (dto.dataEmissao() == null || dto.dataEmissao().isAfter(LocalDate.now())) {
            throw new ValidationException("dataEmissao", "A emissão é obrigatória e não pode ser futura.");
        }
        if (!TipoCredencialHabilitacao.CADASTRO_SINARM_PF.getId().equals(dto.tipoCredencialId())
                && dto.dataValidade() == null) {
            throw new ValidationException("dataValidade", "Informe a validade da credencial.");
        }
        if (dto.dataValidade() != null && dto.dataValidade().isBefore(LocalDate.now())) {
            throw new ValidationException("dataValidade", "A credencial informada já está vencida.");
        }
        clienteRepository.getEntityManager().refresh(cliente, jakarta.persistence.LockModeType.PESSIMISTIC_WRITE);
        var tipo = TipoCredencialHabilitacao.valueOf(dto.tipoCredencialId());
        var cred = id == null ? new CredencialHabilitacao() : credencialRepository
                .find("id = ?1 and cliente.id = ?2", id, cliente.getId())
                .withLock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE).firstResultOptional()
                .orElseThrow(() -> new ResourceNotFoundException("Credencial não encontrada."));
        if (id != null && (tipo != cred.getTipoCredencial() || !numeroNorm.equals(cred.getNumeroCredencial()))) {
            throw new ConflitoNegocioException("Cadastre uma nova credencial para outro número ou tipo.");
        }
        if (id == null && cliente.getCredenciais().stream().anyMatch(c ->
                c.getTipoCredencial() == tipo && numeroNorm.equals(c.getNumeroCredencial()))) {
            throw new ConflitoNegocioException("Credencial já cadastrada. Use a opção de atualizar.");
        }
        if (Boolean.TRUE.equals(dto.principal())) {
            cliente.getCredenciais().forEach(c -> c.setPrincipal(false));
        }
        cred.setCliente(cliente);
        cred.setTipoCredencial(tipo);
        cred.setNumeroCredencial(numeroNorm);
        cred.setOrgaoEmissor(OrgaoRegulador.valueOf(dto.orgaoEmissorId()));
        cred.setUfOuRegiaoMilitar(dto.ufOuRegiaoMilitar().strip().toUpperCase(Locale.ROOT));
        cred.setDataEmissao(dto.dataEmissao());
        cred.setDataValidade(dto.dataValidade());
        cred.setPossuiDeclaracaoSegurancaAcervo(dto.possuiDeclaracaoSegurancaAcervo());
        cred.setPrincipal(Boolean.TRUE.equals(dto.principal()) || cliente.getCredenciais().isEmpty());
        cred.setStatusValidacao(StatusValidacaoDocumento.EM_ANALISE);
        if (id == null) {
            credencialRepository.persist(cred);
            cliente.getCredenciais().add(cred);
        }
        notificacoes.registrar("CREDENCIAL_CLIENTE_ENVIADA",
                id == null ? "Credencial enviada" : "Credencial atualizada", cliente.getId());
        return ResponseMappers.toCredencial(cred);
    }

    @Transactional
    public void removerCredencial(Long id) {
        Cliente cliente = authService.obterClienteAutenticado();
        CredencialHabilitacao cred = credencialRepository.find("id = ?1 AND cliente.id = ?2", id, cliente.getId())
                .withLock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
                .firstResultOptional()
                .orElseThrow(() -> new ResourceNotFoundException("Credencial não encontrada."));
        if (cred.getStatusValidacao() != StatusValidacaoDocumento.PENDENTE_ENVIO) {
            throw new ConflitoNegocioException("Credenciais já submetidas são preservadas no histórico.");
        }
        credencialRepository.delete(cred);
    }

    @Transactional
    public EnderecoResponseDTO criarEndereco(EnderecoDTO dto) {
        Cliente cliente = authService.obterClienteAutenticado();
        clienteRepository.getEntityManager().refresh(cliente, jakarta.persistence.LockModeType.PESSIMISTIC_WRITE);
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
        clienteRepository.getEntityManager().refresh(cliente, jakarta.persistence.LockModeType.PESSIMISTIC_WRITE);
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
        clienteRepository.getEntityManager().refresh(cliente, jakarta.persistence.LockModeType.PESSIMISTIC_WRITE);
        Endereco alvo = enderecoRepository.find("id = ?1 AND cliente.id = ?2", id, cliente.getId())
                .firstResultOptional()
                .orElseThrow(() -> new ResourceNotFoundException("Endereço não encontrado."));
        if (cliente.getEnderecos().size() <= 1) {
            throw new ConflitoNegocioException("Não é permitido excluir o único endereço de guarda salvo.");
        }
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

    public PageResponse<ArmaResponseDTO> paginaDesejos(String ordenar, int page, int size) {
        PageResponse.validarPagina(page, size);
        String ordem = switch (ordenar == null || ordenar.isBlank() ? "recentes" : ordenar) {
            case "recentes" -> "id DESC";
            case "nome" -> "LOWER(arma.nome) ASC, id DESC";
            case "menor-preco" -> "arma.preco ASC, id DESC";
            case "maior-preco" -> "arma.preco DESC, id DESC";
            default -> throw new ValidationException("ordenar", "Ordenação inválida.");
        };
        Cliente cliente = authService.obterClienteAutenticado();
        var consulta = desejoRepository.find("cliente.id = ?1 ORDER BY " + ordem, cliente.getId());
        long total = consulta.count();
        page = PageResponse.limitarPagina(page, size, total);
        var itens = consulta.page(page, size).list().stream().map(d -> ResponseMappers.toArma(d.getArma())).toList();
        return PageResponse.of(itens, page, size, total);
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
