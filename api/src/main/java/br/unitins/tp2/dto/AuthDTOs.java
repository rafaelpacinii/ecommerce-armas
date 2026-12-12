package br.unitins.tp2.dto;

import java.time.LocalDate;
import java.util.List;
import java.util.Set;
import br.unitins.tp2.model.PermissaoAdministrativa;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.Pattern;

public final class AuthDTOs {
    private AuthDTOs() {}
    private static final String TOKEN_EMAIL = "[a-f0-9-]{36}\\.[A-Za-z0-9_-]{43}";

    public record EmailAutenticacaoDTO(@NotBlank @Email @Size(max = 254) String email) {}
    public record CodigoAcessoDTO(@NotBlank @Email @Size(max = 254) String email,
            @NotBlank @Pattern(regexp = "[0-9]{6}") String codigo) {}
    public record TokenEmailDTO(@NotBlank @Pattern(regexp = TOKEN_EMAIL) String token) {}
    public record RecuperarSenhaDTO(@NotBlank @Pattern(regexp = TOKEN_EMAIL) String token,
            @NotBlank @Size(min = 8, max = 128) String novaSenha) {}
    public record ConfirmarEnderecoDTO(@NotBlank @Email @Size(max = 254) String email,
            @NotBlank @Size(max = 128) String senhaAtual) {}
    public record AtualizarNomeDTO(@NotBlank @Size(min = 3, max = 150) String nomeCompleto) {}

    public record EmailDTO(@NotBlank @Size(max = 254) String email) {}
    public record ConvidarDTO(@NotBlank @Email @Size(max = 254) String email,
            Set<@NotNull PermissaoAdministrativa> permissoes) {}
    public record AtualizarPermissoesDTO(@NotNull Set<@NotNull PermissaoAdministrativa> permissoes) {}
    public record IntegranteDTO(Long id, String nomeCompleto, String email, String matricula, String cargo,
            boolean ativo, boolean administradorGeral, Set<PermissaoAdministrativa> permissoes) {}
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
            @Size(max = 120) String ocupacaoLicita,
            @Pattern(regexp = "[0-9]{2}") String ddd,
            @Pattern(regexp = "[0-9]{4,5}-?[0-9]{4}") String telefone) {}

    public record AlterarSenhaDTO(
            @NotBlank @Size(max = 128) String senhaAtual,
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
            String matriculaAdmin,
            boolean emailVerificado,
            Set<PermissaoAdministrativa> permissoes,
            boolean administradorGeral) {}

    public record SessaoResponseDTO(
            String accessToken,
            String tokenType,
            long expiresIn,
            boolean trocaSenhaObrigatoria,
            UsuarioLogadoResponseDTO usuario) {}
}
