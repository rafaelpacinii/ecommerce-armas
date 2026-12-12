import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { adminGuard } from '../../guards/auth.guard';
import type { Detalhe } from '../../models/pedido-catalogo.model';
import { adminRoutes } from '../../resolvers/admin.routes';
import { rotasMinhaConta } from '../../resolvers/minha-conta.routes';
import { redirecionamentosPublicos } from '../../resolvers/rotas-compatibilidade';
import { AuthService } from '../../services/auth.service';
import { ComprasApiService } from '../../services/compras-api.service';
import { PedidoApiService } from '../../services/pedido-api.service';
import { AdminApiService } from '../../services/admin-api.service';
import { customerOrderRoutes } from '../../resolvers/pedido.routes';
import { PedidoDetalhePageComponent } from './pedido-detalhe';

describe('Detalhes do pedido', () => {
  it.each([
    { rota: '/minha-conta/meus-pedidos-', equipe: false, legado: true },
    { rota: '/meus-pedidos/', equipe: false, legado: true },
    { rota: '/admin/pedidos/', equipe: true, legado: false },
  ])('exibe autores e o aviso fiscal em $rota', async ({ rota, equipe, legado }) => {
    const id = '11111111-1111-4111-8111-111111111111';
    const data = '2026-12-09T12:00:00Z';
    const detalhe: Detalhe = {
      pedido: {
        id, perfil: 'CIDADAO', modalidade: 'RETIRADA', etapa: 'AGUARDANDO_REGISTRO',
        pagamento: 'CONFIRMADO', criadoEm: data, atualizadoEm: data,
      },
      acoes: [], totalCentavos: 0, stripe: false, nota: 'REC-TESTE', horario: null,
      expiraEm: data, itens: [], unidades: [], documentos: [],
      historico: [
        { autor: 'Cliente', anterior: null, atual: 'AGUARDANDO_PAGAMENTO', descricao: 'Pedido criado.', em: data },
        { autor: 'Simulador', anterior: 'AGUARDANDO_PAGAMENTO', atual: 'RESERVADO', descricao: 'Pagamento confirmado.', em: data },
        { autor: 'Equipe', anterior: 'ANALISE_INICIAL', atual: 'AGUARDANDO_REGISTRO', descricao: 'Documento conferido.', em: data },
      ],
    };
    const consultar = vi.fn().mockResolvedValue(detalhe);
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          ...redirecionamentosPublicos,
          { path: 'minha-conta', children: rotasMinhaConta },
          { path: 'admin', canActivate: [adminGuard], children: adminRoutes },
        ]),
        { provide: ComprasApiService, useValue: { pedido: consultar } },
        { provide: AuthService, useValue: {
          usuario: () => ({ permissoes: equipe ? ["PEDIDOS_COMPLIANCE"] : [] }),
          isAuthenticated: () => true, isAdmin: () => equipe, trocaSenhaObrigatoria: () => false,
        } },
      ],
    });

    const harness = await RouterTestingHarness.create();
    const retorno = legado ? '?pagamento=retorno' : '';
    await harness.navigateByUrl(rota + id + retorno, PedidoDetalhePageComponent);
    if (legado) {
      expect(TestBed.inject(Router).url).toBe('/minha-conta/meus-pedidos/' + id + '/detalhes' + retorno);
    }
    await harness.fixture.whenStable();
    harness.detectChanges();

    const tela = harness.routeNativeElement!;
    const historico = tela.querySelector('.historico')?.textContent;
    expect(consultar).toHaveBeenCalledWith(id, equipe);
    expect(historico).toContain('Cliente · Aguardando pagamento');
    expect(historico).toContain('Sistema · Estoque reservado');
    expect(historico).toContain('Equipe · Aguardando registro');
    expect(historico).not.toContain('Simulador');
    expect(tela.textContent).toContain('Registro interno de liberação do pedido.');
  });

  it.each([
    { rota: '/minha-conta/meus-pedidos-PED-2026-441015', equipe: false, referencia: 'PED-2026-441015' },
    { rota: '/minha-conta/meus-pedidos/PED-2026-441015/detalhes?pagamento=retorno', equipe: false, referencia: 'PED-2026-441015' },
    { rota: '/minha-conta/meus-pedidos/PED-2026-441015/pagamento', equipe: false, referencia: 'PED-2026-441015' },
    { rota: '/minha-conta/meus-pedidos-42', equipe: false, referencia: 42 },
    { rota: '/pedidos/PED-2026-441015/pagamento', equipe: false, referencia: 'PED-2026-441015' },
    { rota: '/admin/pedidos/PED-2026-441015', equipe: true, referencia: 'PED-2026-441015' },
    { rota: '/admin/pedidos/ped-2026-441015-42', equipe: true, referencia: 42 },
  ])('selects the authorized lookup for $rota', async ({ rota, equipe, referencia }) => {
    const consultar = vi.fn().mockRejectedValue(new Error('Pedido não encontrado.'));
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          ...customerOrderRoutes,
          { path: 'minha-conta', children: rotasMinhaConta },
          { path: 'admin', canActivate: [adminGuard], children: adminRoutes },
        ]),
        { provide: PedidoApiService, useValue: {
          buscarMeuPedido: consultar,
          obterConfigPagamento: vi.fn().mockResolvedValue(null),
        } },
        { provide: AdminApiService, useValue: { buscarPedido: consultar } },
        { provide: AuthService, useValue: {
          usuario: () => ({ permissoes: equipe ? ["PEDIDOS_COMPLIANCE"] : [] }),
          isAuthenticated: () => true, isAdmin: () => equipe, trocaSenhaObrigatoria: () => false,
        } },
      ],
    });

    const harness = await RouterTestingHarness.create(rota);
    await harness.fixture.whenStable();
    expect(consultar).toHaveBeenCalledWith(referencia);
  });

});
