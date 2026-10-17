import { useState } from 'react';
import { urlImagen } from '../services/api';

const MONEDA = 'Q';

const formatearPrecio = (valor) => `${MONEDA} ${Number(valor).toFixed(2)}`;

export default function EspacioCard({ espacio }) {
    const [indice, setIndice] = useState(0);
    const { imagenes } = espacio;
    const imagenActual = imagenes[indice];

    return (
        <article className="tarjeta">
            <div className="tarjeta-foto">
                {imagenActual ? (
                    <img src={urlImagen(imagenActual.url)} alt={`${espacio.nombre}, foto ${indice + 1}`} />
                ) : (
                    <div className="sin-foto">Sin fotos</div>
                )}
            </div>

            {imagenes.length > 1 && (
                <div className="miniaturas">
                    {imagenes.map((imagen, i) => (
                        <button
                            key={imagen.url}
                            type="button"
                            className="miniatura"
                            aria-current={i === indice}
                            aria-label={`Ver foto ${i + 1}`}
                            onClick={() => setIndice(i)}
                        >
                            <img src={urlImagen(imagen.url)} alt="" />
                        </button>
                    ))}
                </div>
            )}

            <div className="tarjeta-cuerpo">
                <h2>{espacio.nombre}</h2>
                <p className="tarjeta-tipo">
                    {espacio.tipo.replaceAll('_', ' ')}, capacidad para {espacio.capacidad} personas
                </p>
                {espacio.descripcion && <p>{espacio.descripcion}</p>}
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