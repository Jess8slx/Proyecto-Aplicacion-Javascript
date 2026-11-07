import { useState } from 'react';
import { urlImagen } from '../services/api';
import { etiquetaSingular, tonoDelTipo } from '../utils/tipos';

const MONEDA = 'Q';

const formatearPrecio = (valor) => `${MONEDA} ${Number(valor).toFixed(2)}`;

export default function EspacioCard({ espacio }) {
    const [indice, setIndice] = useState(0);
    const { imagenes } = espacio;
    const imagenActual = imagenes[indice];

    return (
        <article className={`tarjeta tono-${tonoDelTipo(espacio.tipo)}`}>
            <div className="tarjeta-foto">
                {imagenActual ? (
                    <img
                        src={urlImagen(imagenActual.url)}
                        alt={`${espacio.nombre}, foto ${indice + 1}`}
                    />
                ) : (
                    <div className="sin-foto">Sin fotos</div>
                )}

                {imagenes.length > 1 && (
                    <div className="puntos">
                        {imagenes.map((imagen, i) => (
                            <button
                                key={imagen.url}
                                type="button"
                                className="punto"
                                aria-current={i === indice}
                                aria-label={`Ver foto ${i + 1} de ${imagenes.length}`}
                                onClick={() => setIndice(i)}
                            />
                        ))}
                    </div>
                )}
            </div>

            <div className="tarjeta-info">
                <h3>{espacio.nombre}</h3>
                <div className="tarjeta-meta">
                    <span className="tarjeta-tipo">{etiquetaSingular(espacio.tipo)}</span>
                    <span>
                        Para {espacio.capacidad} {espacio.capacidad === 1 ? 'persona' : 'personas'}
                    </span>
                </div>
                <dl className="tarifas">
                    {espacio.permite_hora && (
                        <div>
                            <dt>Por hora</dt>
                            <dd>{formatearPrecio(espacio.precio_hora)}</dd>
                        </div>
                    )}
                    {espacio.permite_dia && (
                        <div>
                            <dt>Day pass</dt>
                            <dd>{formatearPrecio(espacio.precio_dia)}</dd>
                        </div>
                    )}
                </dl>
            </div>
        </article>
    );
}