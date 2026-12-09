package br.unitins.tp2.dto;

import java.util.List;

public record PageResponse<T>(List<T> content, int page, int size, long totalElements, int totalPages) {
    public static void validarPagina(int page, int size) {
        if (page < 0 || size < 1 || size > 50 || (long) page * size > Integer.MAX_VALUE) {
            throw new br.unitins.tp2.exception.ValidationException("page", "Página inválida ou tamanho fora de 1 a 50.");
        }
    }

    public static int limitarPagina(int page, int size, long totalElements) {
        long ultima = totalElements == 0 ? 0 : (totalElements - 1) / size;
        return (int) Math.min(page, ultima);
    }

    public static <T> PageResponse<T> of(List<T> content, int page, int size, long totalElements) {
        int totalPages = size <= 0 ? 1 : (int) Math.ceil((double) totalElements / size);
        return new PageResponse<>(content, page, size, totalElements, totalPages);
    }
}
