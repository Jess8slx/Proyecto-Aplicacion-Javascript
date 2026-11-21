export default function Seccion({ id, numero, etiqueta, titulo, descripcion, variante, children }) {
    return (
        <section id={id} className={`seccion seccion-${variante}`} aria-labelledby={`${id}-titulo`}>
            <div className="seccion-interior">
                <header className="seccion-cabecera">
                    <p className="seccion-etiqueta"><span>{numero}</span>{etiqueta}</p>
                    <h2 id={`${id}-titulo`}>{titulo}</h2>
                    {descripcion && <p className="seccion-descripcion">{descripcion}</p>}
                </header>
                {children}
            </div>
        </section>
    );
}