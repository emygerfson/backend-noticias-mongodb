/**
 * Verifica se a API está rodando em produção ou hospedada no Render (HTTPS).
 */
export function ehAmbienteProducao() {
  return (
    process.env.NODE_ENV === "production" ||
    process.env.RENDER === "true" ||
    Boolean(process.env.RENDER_EXTERNAL_URL)
  );
}

/**
 * Retorna as opções de cookie de sessão compatíveis com desenvolvimento local e cross-site HTTPS em produção.
 */
export function obterOpcoesCookieSessao() {
  const emProducao = ehAmbienteProducao();

  return {
    httpOnly: true,
    secure: emProducao,
    partitioned: emProducao,
    sameSite: emProducao ? "none" : "lax",
    path: "/",
  };
}
