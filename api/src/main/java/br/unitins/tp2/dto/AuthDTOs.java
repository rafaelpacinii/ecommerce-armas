package br.unitins.tp2.dto;

import java.time.LocalDate;
import java.util.List;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public final class AuthDTOs {
    private AuthDTOs() {}

    public record EmailDTO(@NotBlank @Size(max = 254) String email) {}
    public record ConvidarDTO(@NotBlank @Email @Size(max = 254) String email) {}
    public record AtivarConviteDTO(@NotBlank @Email @Size(max = 254) String email,
            @NotBlank @jakarta.validation.constraints.Pattern(regexp="[0-9]{6}") String codigo,
            @NotBlank @Size(min=12,max=128) String senha, @NotBlank @Size(min=3,max=150) String nomeCompleto,
            @NotBlank String cpf, @NotNull @jakarta.validation.constraints.Past LocalDate dataNascimento) {}

    public record LoginDTO(
            @NotBlank @Email String email,
            @NotBlank @Size(min = 6, max = 128) String senha) {}

    public record CadastroClienteDTO(
            @NotBlank @Size(min = 3, max = 150) String nomeCompleto,
            @NotBlank String cpf,
            @NotNull LocalDate dataNascimento,
            @NotBlank @Email @Size(max = 254) String email,
            @NotBlank @Size(min = 8, max = 128) String senha,
            @NotNull Integer categoriaAdquirenteId,
            String ocupacaoLicita,
            String ddd,
            String telefone) {}

    public record AlterarSenhaDTO(
            @NotBlank String senhaAtual,
            @NotBlank @Size(min = 8, max = 128) String novaSenha) {}

    public record UsuarioLogadoResponseDTO(
            Long usuarioId,
            Long pessoaId,
            String nomeCompleto,
            String email,
            String cpf,
            boolean trocaSenhaObrigatoria,
            List<String> perfis,
            EnumItemDTO categoriaAdquirente,
            String matriculaAdmin) {}

    public record SessaoResponseDTO(
            String accessToken,
            String tokenType,
            long expiresIn,
            boolean trocaSenhaObrigatoria,
            UsuarioLogadoResponseDTO usuario) {}
}
