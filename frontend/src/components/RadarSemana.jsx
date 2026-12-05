import { useState } from 'react';

const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const CORTOS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

const TAMANO = 360;
const CENTRO = TAMANO / 2;
const RADIO = 116;
const RADIO_ETIQUETA = RADIO + 26;
const ANILLOS = 4;

// El lunes queda arriba (como el norte de una brújula) y los días avanzan en sentido horario
const angulo = (indice) => -Math.PI / 2 + (indice * 2 * Math.PI) / DIAS.length;

const punto = (indice, fraccion, radio = RADIO) => ({
    x: CENTRO + Math.cos(angulo(indice)) * radio * fraccion,
    y: CENTRO + Math.sin(angulo(indice)) * radio * fraccion
});

const poligono = (fracciones) =>
    fracciones
        .map((fraccion, indice) => {
            const { x, y } = punto(indice, fraccion);
            return `${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(' ');

const etiquetaReservas = (cantidad) => `${cantidad} ${cantidad === 1 ? 'reserva' : 'reservas'}`;

export default function RadarSemana({ datos }) {
    const [activo, setActivo] = useState(null);

    const valores = datos.map((d) => d.reservas);
    const maximo = Math.max(...valores);
    // El tope es múltiplo de los anillos para que la escala siempre sea de números enteros
    const tope = Math.max(ANILLOS, Math.ceil(maximo / ANILLOS) * ANILLOS);
    const fracciones = valores.map((valor) => valor / tope);

    const lider = maximo > 0 ? valores.indexOf(maximo) : null;
    const mostrado = activo ?? lider;

    const lectura =
        mostrado === null
            ? 'Sin reservas en este periodo'
            : `${DIAS[mostrado]}: ${etiquetaReservas(valores[mostrado])}${activo === null ? ' (el día más activo)' : ''}`;

    return (
        <div>
            <svg
                className="radar"
                viewBox={`0 0 ${TAMANO} ${TAMANO}`}
                role="group"
                aria-label="Reservas por día de la semana"
            >
                {Array.from({ length: ANILLOS }, (_, k) => (k + 1) / ANILLOS).map((fraccion) => (
                    <polygon
                        key={fraccion}
                        className="radar-anillo"
                        points={poligono(Array(DIAS.length).fill(fraccion))}
                    />
                ))}

                {DIAS.map((dia, indice) => {
                    const fin = punto(indice, 1);
                    return <line key={dia} className="radar-eje" x1={CENTRO} y1={CENTRO} x2={fin.x} y2={fin.y} />;
                })}

                {Array.from({ length: ANILLOS }, (_, k) => k + 1).map((anillo) => (
                    <text
                        key={anillo}
                        className="radar-escala"
                        x={CENTRO + 4}
                        y={CENTRO - (RADIO * anillo) / ANILLOS + 11}
                    >
                        {(tope * anillo) / ANILLOS}
                    </text>
                ))}

                {/* La clave reinicia la animación cuando cambian los datos */}
                <g key={valores.join('-')} className="radar-datos">
                    <polygon className="radar-area" points={poligono(fracciones)} />
                </g>

                {DIAS.map((dia, indice) => {
                    const { x, y } = punto(indice, fracciones[indice]);
                    const etiqueta = punto(indice, 1, RADIO_ETIQUETA);
                    const coseno = Math.cos(angulo(indice));
                    const ancla = coseno > 0.3 ? 'start' : coseno < -0.3 ? 'end' : 'middle';
                    const esActivo = mostrado === indice;

                    return (
                        <g key={dia}>
                            <text
                                className={esActivo ? 'radar-etiqueta radar-etiqueta-activa' : 'radar-etiqueta'}
                                x={etiqueta.x}
                                y={etiqueta.y}
                                textAnchor={ancla}
                                dominantBaseline="middle"
                            >
                                {CORTOS[indice]}
                            </text>

                            <g
                                className="radar-sitio"
                                tabIndex={0}
                                role="img"
                                aria-label={`${dia}: ${etiquetaReservas(valores[indice])}`}
                                onMouseEnter={() => setActivo(indice)}
                                onMouseLeave={() => setActivo(null)}
                                onFocus={() => setActivo(indice)}
                                onBlur={() => setActivo(null)}
                            >
                                <circle cx={x} cy={y} r="16" fill="transparent" />
                                <circle
                                    className={esActivo ? 'radar-punto radar-punto-activo' : 'radar-punto'}
                                    cx={x}
                                    cy={y}
                                    r={esActivo ? 7 : 5}
                                />
                            </g>
                        </g>
                    );
                })}
            </svg>

            <p className="radar-lectura" aria-live="polite">{lectura}</p>
        </div>
    );
}