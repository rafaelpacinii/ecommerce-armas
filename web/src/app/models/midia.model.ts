export interface PaginaMidiaDTO {
  disponivel: boolean;
  objetos: { nome: string; alteradoEm: string; bytes: number }[];
  proximoCursor: string | null;
}

export interface UploadArquivoResponseDTO {
  chave: string;
  url: string;
  nomeOriginal: string;
  mimeType: string;
  tamanhoBytes: number;
}
