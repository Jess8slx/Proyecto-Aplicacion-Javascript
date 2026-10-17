export default function Paginacion({ pagina, totalPaginas, alCambiar }) {
    if (totalPaginas <= 1) return null;

    const numeros = Array.from({ length: totalPaginas }, (_, i) => i + 1);

    return (
        <nav className="paginacion" aria-label="Paginación">
            <button
                type="button"
                className="boton boton-secundario"
                disabled={pagina <= 1}
                onClick={() => alCambiar(pagina - 1)}
            >
                Anterior
            </button>

            {numeros.map((n) => (
                <button
                    key={n}
                    type="button"
                    className={n === pagina ? 'boton' : 'boton boton-secundario'}
                    aria-current={n === pagina ? 'page' : undefined}
                    onClick={() => alCambiar(n)}
                >
                    {n}
                </button>
            ))}

            <button
                type="button"
                className="boton boton-secundario"
                disabled={pagina >= totalPaginas}
                onClick={() => alCambiar(pagina + 1)}
            >
                Siguiente
            </button>
        </nav>
    );
}