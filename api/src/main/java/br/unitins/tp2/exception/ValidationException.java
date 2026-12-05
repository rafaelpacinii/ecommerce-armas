package br.unitins.tp2.exception;

import java.util.List;

public class ValidationException extends RuntimeException {
    private final List<Problem.FieldError> errors;

    public ValidationException(String detail) {
        super(detail);
        this.errors = List.of();
    }

    public ValidationException(String field, String message) {
        super(message);
        this.errors = List.of(new Problem.FieldError(field, message));
    }

    public ValidationException(String detail, List<Problem.FieldError> errors) {
        super(detail);
        this.errors = errors == null ? List.of() : errors;
    }

    public List<Problem.FieldError> getErrors() { return errors; }
}
