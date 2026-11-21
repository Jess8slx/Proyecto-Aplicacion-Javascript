import { ChevronLeft, ChevronRight } from 'lucide-react';
import EspacioCard from './EspacioCard';

export default function CarruselEspacios({ paginas, totalPaginas, pagina, alCambiar }) {
    const actual = Math.min(pagina, totalPaginas);
    const numeros = Array.from({ length: totalPaginas }, (_, i) => i + 1);

    return (
        <div className="carrusel">
            <div className="carrusel-escenario">
                <div className="carrusel-ventana">
                    <div className="carrusel-pista" style={{ transform: `translateX(-${(actual - 1) * 100}%)` }}>
                        {numeros.map((n) => (
                            <div key={n} className="carrusel-hoja" inert={n !== actual}>
                                <div className="rejilla">
                                    {(paginas[n] ?? []).map((espacio) => (
                                        <EspacioCard key={espacio.id_espacio} espacio={espacio} />
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {totalPaginas > 1 && (
                    <>
                        <button
                            type="button" className="flecha-carrusel flecha-anterior"
                            aria-label="Espacios anteriores" disabled={actual === 1}
                            onClick={() => alCambiar(actual - 1)}
                        >
                            <ChevronLeft size={24} aria-hidden="true" />
                        </button>
                        <button
                            type="button" className="flecha-carrusel flecha-siguiente"
                            aria-label="Más espacios" disabled={actual === totalPaginas}
                            onClick={() => alCambiar(actual + 1)}
                        >
                            <ChevronRight size={24} aria-hidden="true" />
                        </button>
                    </>
                )}
            </div>

            {totalPaginas > 1 && (
                <>
                    <div className="progreso">
                        <div className="progreso-barra">
                            <div
                                className="progreso-marca"
                                style={{ width: `${100 / totalPaginas}%`, transform: `translateX(${(actual - 1) * 100}%)` }}
                            />
                        </div>
                        <div className="progreso-botones" style={{ gridTemplateColumns: `repeat(${totalPaginas}, 1fr)` }}>
                            {numeros.map((n) => (
                                <button
                                    key={n} type="button"
                                    aria-label={`Ir al grupo ${n} de ${totalPaginas}`}
                                    aria-current={n === actual ? 'true' : undefined}
                                    onClick={() => alCambiar(n)}
                                />
                            ))}
                        </div>
                    </div>
                    <p className="solo-lectores" role="status">Grupo {actual} de {totalPaginas}</p>
                </>
            )}
        </div>
    );
}