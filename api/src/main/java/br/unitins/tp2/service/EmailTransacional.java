package br.unitins.tp2.service;

import java.net.URI;
import java.util.Optional;
import br.unitins.tp2.exception.AutenticacaoException;
import io.quarkus.mailer.Mail;
import io.quarkus.mailer.Mailer;
import io.quarkus.mailer.reactive.ReactiveMailer;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.enterprise.event.Observes;
import jakarta.enterprise.event.TransactionPhase;
import jakarta.inject.Inject;
import org.eclipse.microprofile.config.inject.ConfigProperty;
import org.jboss.logging.Logger;

@ApplicationScoped
public class EmailTransacional {
    private static final Logger LOG = Logger.getLogger(EmailTransacional.class);

    @Inject Mailer mailer;
    @Inject ReactiveMailer reactiveMailer;
    @ConfigProperty(name = "auth.email.enabled", defaultValue = "false") boolean habilitado;
    @ConfigProperty(name = "auth.email.public.url", defaultValue = "http://localhost:4200") String origem;
    @ConfigProperty(name = "quarkus.mailer.from") Optional<String> remetente;

    record Mensagem(String destino, String assunto, String texto) {}

    public boolean habilitado() {
        return habilitado;
    }

    void exigirDisponivel() {
        if (!habilitado || remetente.filter(valor -> !valor.isBlank()).isEmpty()) {
            throw indisponivel();
        }
    }

    String link(String caminho, String token) {
        URI url;
        try {
            url = URI.create(origem.strip());
        } catch (IllegalArgumentException e) {
            throw indisponivel();
        }
        boolean loopback = "localhost".equals(url.getHost()) || "127.0.0.1".equals(url.getHost());
        if (url.getHost() == null || url.getRawUserInfo() != null || url.getRawQuery() != null
                || url.getRawFragment() != null || (!url.getRawPath().isEmpty() && !"/".equals(url.getRawPath()))
                || !("https".equals(url.getScheme()) || (loopback && "http".equals(url.getScheme())))) {
            throw indisponivel();
        }
        return url.resolve(caminho + "#token=" + token).toASCIIString();
    }

    void enviar(String destino, String assunto, String texto) {
        exigirDisponivel();
        try {
            mailer.send(Mail.withText(destino, assunto, texto));
        } catch (RuntimeException e) {
            LOG.warn("Transactional SMTP delivery failed.");
            throw indisponivel();
        }
    }

    void enviarAposCommit(@Observes(during = TransactionPhase.AFTER_SUCCESS) Mensagem mensagem) {
        reactiveMailer.send(Mail.withText(mensagem.destino(), mensagem.assunto(), mensagem.texto()))
                .subscribe().with(ignorado -> {}, erro -> LOG.warn("Transactional SMTP delivery failed."));
    }

    static AutenticacaoException indisponivel() {
        return new AutenticacaoException(503, "Serviço de e-mail indisponível",
                "O envio de e-mails está indisponível. Tente novamente mais tarde.");
    }
}
