import { inject } from "@angular/core";
import { Router, Routes } from "@angular/router";
import { clienteGuard } from "../guards/auth.guard";
import { detalhesPedidoNaConta } from "./pedido.routes";

export const secoesDaConta = [
  {
    id: "pedidos",
    icone: "receipt_long",
    caminho: "meus-pedidos",
    nome: "Meus pedidos",
    descricao: "Consulte seu histórico e acompanhe o status dos pedidos.",
  },
  {
    id: "perfil",
    icone: "person_outline",
    caminho: "dados-pessoais",
    nome: "Dados pessoais",
    descricao:
      "Consulte seus dados, edite seus contatos e gerencie a senha da conta.",
  },
  {
    id: "credenciais",
    icone: "badge",
    caminho: "credenciais",
    nome: "Credenciais CR / Funcional",
    descricao: "Consulte seus registros e o status da validação.",
  },
  {
    id: "enderecos",
    icone: "place",
    caminho: "enderecos",
    nome: "Endereços de guarda (DSA)",
    descricao: "Consulte e gerencie seus endereços de guarda cadastrados.",
  },
  {
    id: "favoritos",
    icone: "favorite_border",
    caminho: "favoritos",
    nome: "Favoritos",
    descricao: "Consulte os modelos que você salvou.",
  },
] as const;
export type SecaoDaConta = (typeof secoesDaConta)[number]["id"];

const carregarConta = () =>
  import("../components/storefront/customer-portal/minha-conta").then(
    (m) => m.MinhaContaPageComponent,
  );

export const rotasMinhaConta: Routes = [
  {
    path: "",
    pathMatch: "full",
    redirectTo: ({ queryParams, fragment }) => {
      const { secao, ...restantes } = queryParams;
      const caminho =
        secoesDaConta.find(({ id }) => id === secao)?.caminho ?? "meus-pedidos";
      return inject(Router).createUrlTree(["/minha-conta", caminho], {
        queryParams: restantes,
        fragment: fragment ?? undefined,
      });
    },
  },
  ...secoesDaConta.map(({ id, caminho, nome }) => ({
    path: caminho,
    title: nome + " · Arsenal Legal",
    data: { secao: id, permiteTrocaSenha: id === "perfil" },
    canActivate: [clienteGuard],
    loadComponent: carregarConta,
  })),
  {
    path: "credenciais/novo",
    canActivate: [clienteGuard],
    title: "Nova credencial · Arsenal Legal",
    data: { secao: "credenciais", novaCredencial: true },
    loadComponent: carregarConta,
  },
  {
    path: "credenciais/:referencia/editar",
    canActivate: [clienteGuard],
    title: "Atualizar credencial · Arsenal Legal",
    data: { secao: "credenciais", novaCredencial: true },
    loadComponent: carregarConta,
  },
  ...detalhesPedidoNaConta,
  ...["novo", ":referencia"].map((path) => ({
    path: "enderecos/" + path,
    title:
      (path === "novo"
        ? "Novo endereço de guarda"
        : "Editar endereço de guarda") + " · Arsenal Legal",
    data: { secao: "enderecos", novo: path === "novo" },
    canActivate: [clienteGuard],
    loadComponent: carregarConta,
  })),
];
