import { HttpErrorResponse } from '@angular/common/http';
import { ProblemDetail } from '../../models/api.models';

export function formatarBrl(valor: number | null | undefined): string {
  const num = typeof valor === 'number' && !Number.isNaN(valor) ? valor : 0;
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(num);
}

export function formatarCpf(cpf: string | null | undefined): string {
  const d = (cpf ?? '').replace(/\D/g, '').slice(0, 11);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`;
  if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
}

export function formatarCep(cep: string | null | undefined): string {
  const d = (cep ?? '').replace(/\D/g, '').slice(0, 8);
  if (d.length <= 5) return d;
  return `${d.slice(0, 5)}-${d.slice(5)}`;
}

export function formatarDataBr(iso: string | null | undefined): string {
  if (!iso) return '—';
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(dt);
}

export function formatarDataHoraBr(iso: string | null | undefined): string {
  if (!iso) return '—';
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(dt);
}

export function slugify(valor: string): string {
  return valor
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function extrairMensagemErro(err: unknown, fallback = 'Não foi possível concluir a operação.'): string {
  if (err instanceof HttpErrorResponse) {
    const body = err.error as Partial<ProblemDetail> | string | null;
    if (body && typeof body === 'object') {
      if (Array.isArray(body.errors) && body.errors.length > 0) {
        return body.errors.map((e) => `${e.field}: ${e.message}`).join(' • ');
      }
      if (body.detail) return body.detail;
      if (body.title) return body.title;
    }
    if (typeof body === 'string' && body.trim()) {
      return body.trim();
    }
    if (err.status === 0) {
      return 'Servidor indisponível no momento. Verifique sua conexão.';
    }
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return fallback;
}

export function badgeClasseStatusPedido(statusId: number | undefined): string {
  switch (statusId) {
    case 1:
      return 'ed-badge ed-badge-warning';
    case 2:
    case 3:
      return 'ed-badge ed-badge-info';
    case 4:
    case 5:
    case 6:
      return 'ed-badge ed-badge-forest';
    case 7:
      return 'ed-badge ed-badge-success';
    case 8:
    case 9:
    case 10:
      return 'ed-badge ed-badge-danger';
    default:
      return 'ed-badge';
  }
}

export function badgeClasseValidacao(statusId: number | undefined): string {
  switch (statusId) {
    case 3:
      return 'ed-badge ed-badge-success';
    case 4:
    case 5:
      return 'ed-badge ed-badge-danger';
    default:
      return 'ed-badge ed-badge-warning';
  }
}
