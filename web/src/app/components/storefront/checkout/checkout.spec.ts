import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { StripeCheckoutService } from '../../../services/stripe-checkout.service';
import { CartService } from '../../../services/cart.service';
import { CatalogoApiService } from '../../../services/catalogo-api.service';
import { ClienteApiService } from '../../../services/cliente-api.service';
import { PedidoApiService } from '../../../services/pedido-api.service';
import { MODALIDADE_ENTREGA_PCE } from '../../../models/logistica.model';
import { CheckoutPageComponent } from './checkout';

describe('Checkout de Aquisição Controlada', () => {
  it('mapeia corretamente Loja/Clube, TECA + Aérea e Transportadora PCE e bloqueia endereço sem cofre DSA', async () => {
    localStorage.clear();
    const revisarCheckout = vi.fn().mockResolvedValue({
      subtotal: 5890,
      valorDesconto: 0,
      codigoCupomAplicado: null,
      frete: 0,
      valorSeguroPce: 0,
      total: 5890,
      prazoEstimadoDiasUteis: 2,
      modalidadeEntrega: { id: 1, nome: 'RETIRADA_PRESENCIAL_UNIDADE', label: 'Retirada presencial' },
      destinoLogisticoResumo: 'Matriz',
      clienteElegivel: true,
      avisosLegais: [],
    });

    const opcoesLogistica = {
      ufConsultada: 'TO',
      unidadesLojaEClube: [
        {
          id: 1, codigoUnidade: 'MATRIZ', nome: 'Cofre Central Palmas',
          tipoUnidade: { id: 1, nome: 'LOJA_FISICA_MATRIZ_FILIAL', label: 'Loja' },
          cnpj: '00000000000100', numeroCrExercito: 'RM11-1', siglaIataAeroporto: null,
          telefoneContato: '6330000000', emailContato: 'loja@exemplo.local', horarioAtendimento: '09-18h',
          cep: '77001090', logradouro: 'Quadra 1', numero: '1', complemento: null, bairro: 'Centro',
          municipio: { id: 1, nome: 'Palmas', codigoIbge: '1721000', uf: 'TO' },
          taxaOperacionalRetirada: 0, prazoDisponibilizacaoDias: 1, ativo: true, versao: 0,
        },
        {
          id: 3, codigoUnidade: 'CLB-1', nome: 'Clube Conveniado',
          tipoUnidade: { id: 3, nome: 'CLUBE_TIRO_CONVENIADO', label: 'Clube' },
          cnpj: '00000000000101', numeroCrExercito: 'RM11-2', siglaIataAeroporto: null,
          telefoneContato: '6330000001', emailContato: 'clube@exemplo.local', horarioAtendimento: '09-18h',
          cep: '77001091', logradouro: 'Rua 2', numero: '2', complemento: null, bairro: 'Sul',
          municipio: { id: 1, nome: 'Palmas', codigoIbge: '1721000', uf: 'TO' },
          taxaOperacionalRetirada: 50, prazoDisponibilizacaoDias: 2, ativo: true, versao: 0,
        },
      ],
      terminaisAereosTeca: [
        {
          id: 5, codigoUnidade: 'TECA-BSB', nome: 'TECA Brasília',
          tipoUnidade: { id: 4, nome: 'TERMINAL_CARGAS_AEROPORTO_TECA', label: 'TECA' },
          cnpj: '00000000000102', numeroCrExercito: 'RM11-3', siglaIataAeroporto: 'BSB',
          telefoneContato: '6130000000', emailContato: 'teca@exemplo.local', horarioAtendimento: '08-17h',
          cep: '71608900', logradouro: 'Aeroporto', numero: 'S/N', complemento: null, bairro: 'Lago Sul',
          municipio: { id: 2, nome: 'Brasília', codigoIbge: '5300108', uf: 'DF' },
          taxaOperacionalRetirada: 120, prazoDisponibilizacaoDias: 2, ativo: true, versao: 0,
        },
      ],
      transportadorasPceHabilitadas: [
        {
          id: 1, razaoSocial: 'TransPCE', nomeFantasia: 'TransPCE Rodoviário', cnpj: '00000000000103',
          numeroCrExercito: 'RM11-4', validadeCrExercito: '2029-12-31', crVigente: true,
          regiaoMilitarVinculacao: '11ª RM',
          modalTransporte: { id: 1, nome: 'RODOVIARIO_ESPECIALIZADO_PCE', label: 'Rodoviário' },
          codigoHomologacaoAnac: null, planoSegurancaAprovado: true, rastreamentoSatelitalAtivo: true,
          urlRastreioPadrao: null, valorBaseFrete: 250, aliquotaSeguroPercentual: 1.5,
          prazoMedioDiasUteis: 5, ufsAtendidas: ['TO', 'DF'], ativo: true, versao: 0,
        },
        {
          id: 2, razaoSocial: 'AereoPCE', nomeFantasia: 'LATAM Cargo PCE', cnpj: '00000000000104',
          numeroCrExercito: 'RM11-5', validadeCrExercito: '2029-12-31', crVigente: true,
          regiaoMilitarVinculacao: '11ª RM',
          modalTransporte: { id: 2, nome: 'AEREO_CARGA_CONTROLADA', label: 'Aéreo' },
          codigoHomologacaoAnac: 'ANAC-1', planoSegurancaAprovado: true, rastreamentoSatelitalAtivo: true,
          urlRastreioPadrao: null, valorBaseFrete: 350, aliquotaSeguroPercentual: 1.8,
          prazoMedioDiasUteis: 3, ufsAtendidas: ['DF', 'TO'], ativo: true, versao: 0,
        },
      ],
    };

    const criarPedido = vi.fn().mockResolvedValue({ id: 42, chaveCheckout: 'fixture' });
    const iniciarPagamento = vi.fn().mockResolvedValue({ stripeCheckoutUrl: 'https://checkout.stripe.com/c/pay/cs_test_fixture' });
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: ClienteApiService,
          useValue: {
            listarEnderecos: vi.fn().mockResolvedValue([
              {
                id: 10, apelido: 'Casa com cofre', destinatario: 'Titular', cep: '77001090',
                logradouro: 'Quadra 1', numero: '10', complemento: null, bairro: 'Centro',
                municipio: { id: 1, nome: 'Palmas', codigoIbge: '1721000', uf: 'TO' },
                tipoEndereco: { id: 1, nome: 'RESIDENCIAL', label: 'Residencial' },
                possuiCofreHomologado: true, principal: true,
              },
              {
                id: 11, apelido: 'Apartamento sem cofre', destinatario: 'Titular', cep: '77001091',
                logradouro: 'Quadra 2', numero: '20', complemento: null, bairro: 'Norte',
                municipio: { id: 1, nome: 'Palmas', codigoIbge: '1721000', uf: 'TO' },
                tipoEndereco: { id: 1, nome: 'RESIDENCIAL', label: 'Residencial' },
                possuiCofreHomologado: false, principal: false,
              },
            ]),
          },
        },
        {
          provide: CatalogoApiService,
          useValue: { consultarOpcoesLogistica: vi.fn().mockResolvedValue(opcoesLogistica) },
        },
        {
          provide: PedidoApiService,
          useValue: {
            revisarCheckout, criarPedido, iniciarPagamento,
            obterConfigPagamento: vi.fn().mockResolvedValue({ stripeConfigurado: true }),
          },
        },
      ],
    });

    const cart = TestBed.inject(CartService);
    cart.limpar();
    cart.adicionar({
      id: 1, sku: 'TAU-G3C', nome: 'Taurus G3c', modeloComercial: 'G3c', descricao: '',
      marca: { id: 1, nome: 'Taurus' } as never,
      categoria: { id: 1, nome: 'Pistolas' } as never,
      calibre: { id: 1, codigoNominal: '.380 ACP' } as never,
      especie: { id: 1, nome: 'PISTOLA', label: 'Pistola' },
      classificacaoLegal: { id: 1, nome: 'USO_PERMITIDO', label: 'Uso permitido' },
      regimeFuncionamento: { id: 2, nome: 'SEMIAUTOMATICA', label: 'Semiautomática' },
      sistemaAcao: { id: 4, nome: 'STRIKER_FIRED', label: 'Striker' },
      tipoAlimentacao: { id: 1, nome: 'CARREGADOR_DESTACAVEL', label: 'Carregador' },
      tipoAlma: { id: 1, nome: 'RAIADA', label: 'Raiada' },
      quantidadeRaias: 6,
      sentidoRaias: { id: 1, nome: 'DEXTROGIRA', label: 'Dextrógira' },
      materialArmacao: { id: 1, nome: 'Polímero' } as never,
      materialCanoFerrolho: { id: 1, nome: 'Aço' } as never,
      acabamento: { id: 1, nome: 'Tenox' } as never,
      paisFabricacao: { id: 1, nome: 'Brasil' } as never,
      sistemaMira: null,
      capacidadeTiros: 12, quantidadeCarregadoresInclusos: 3,
      comprimentoCanoMm: 81, comprimentoCanoPol: '3.2', comprimentoTotalMm: 159,
      alturaMm: 128, larguraMm: 30, pesoDesmuniciadaGramas: 620, pesoGatilhoGf: 2500,
      possuiTrilhoPicatinny: true,
      destreza: { id: 1, nome: 'AMBIDESTRA', label: 'Ambidestra' },
      codigoProdutoPce: null, codigoNcm: '93020000',
      preco: 5890, quantidadeEstoque: 3, disponivelEmEstoque: true, garantiaMeses: 12,
      destaque: true, ordemDestaque: 1, ativo: true,
      mecanismosSeguranca: [], perfisHabilitados: [], imagens: [], versao: 0,
    });

    const fixture = TestBed.createComponent(CheckoutPageComponent);
    fixture.detectChanges();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(revisarCheckout).toHaveBeenCalledWith(expect.objectContaining({
        modalidadeEntregaId: MODALIDADE_ENTREGA_PCE.RETIRADA_PRESENCIAL_UNIDADE,
        unidadeRetiradaId: 1,
        transportadoraPceId: null,
      }));
    });

    const tabs = fixture.nativeElement.querySelectorAll('.mod-tab') as NodeListOf<HTMLButtonElement>;
    tabs[2].click(); // Aeroporto (TECA)
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(revisarCheckout).toHaveBeenLastCalledWith(expect.objectContaining({
        modalidadeEntregaId: MODALIDADE_ENTREGA_PCE.RETIRADA_TERMINAL_AEREO_TECA,
        unidadeRetiradaId: 5,
        transportadoraPceId: 2,
      }));
    });

    tabs[3].click(); // Transportadora PCE
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(revisarCheckout).toHaveBeenLastCalledWith(expect.objectContaining({
        modalidadeEntregaId: MODALIDADE_ENTREGA_PCE.ENTREGA_TRANSPORTADORA_CR_PCE,
        unidadeRetiradaId: null,
        transportadoraPceId: 1,
      }));
    });

    const radiosEndereco = fixture.nativeElement.querySelectorAll('input[name="enderecoId"]') as NodeListOf<HTMLInputElement>;
    radiosEndereco[1].click();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent).toContain('não possui cofre');
    });
    const finalizarBtn = fixture.nativeElement.querySelector('.summary-card button') as HTMLButtonElement;
    expect(finalizarBtn.disabled).toBe(true);

    const abrir = vi.spyOn(TestBed.inject(StripeCheckoutService), 'abrir').mockImplementation(() => {});
    radiosEndereco[0].click();
    fixture.detectChanges();
    const forma = fixture.nativeElement.querySelector('select[name="forma"]') as HTMLSelectElement;
    forma.selectedIndex = 1;
    forma.dispatchEvent(new Event('change'));
    fixture.nativeElement.querySelector('input[name="termosAceitos"]').click();
    const confirmar = fixture.nativeElement.querySelector('button.full-btn') as HTMLButtonElement;
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(confirmar.disabled).toBe(false);
    });
    confirmar.click();
    confirmar.click();
    await vi.waitFor(() => expect(abrir).toHaveBeenCalledWith('https://checkout.stripe.com/c/pay/cs_test_fixture'));
    expect(criarPedido).toHaveBeenCalledTimes(1);
    expect(iniciarPagamento).toHaveBeenCalledWith(42, {
      chaveIdempotencia: 'fixture', formaPagamentoId: 2, simularAprovacaoImediata: false,
    });
    cart.limpar();
  });
});
