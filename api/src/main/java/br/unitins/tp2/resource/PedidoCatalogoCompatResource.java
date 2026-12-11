package br.unitins.tp2.resource;

import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;

/** Keeps existing clients and Stripe webhook registrations on the same order handlers. */
@Deprecated
@Path("/loja")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
public class PedidoCatalogoCompatResource extends PedidoCatalogoResource {
}
