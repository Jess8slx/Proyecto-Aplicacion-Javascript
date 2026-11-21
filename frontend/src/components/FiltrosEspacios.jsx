import { useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { fechaATexto } from '../utils/fechas';
import { FILTROS_VACIOS, contarFiltros } from '../utils/filtros';
import { Check, SlidersHorizontal } from 'lucide-react';

const AYUDA_PRECIO = {
    hora: 'Se aplica al precio por hora.',
    dia: 'Se aplica al precio del day pass.',
    '': 'Sin modalidad, alcanza con que una de sus tarifas esté en el rango.'
};

function validar(filtros) {
    const { precio_min: minimo, precio_max: maximo, desde, hasta } = filtros;

    if (minimo !== '' && maximo !== '' && Number(minimo) > Number(maximo)) {
        return 'El precio mínimo no puede ser mayor que el máximo.';
    }
    if (Boolean(desde) !== Boolean(hasta)) {
        return 'Para buscar por disponibilidad indicá el primer y el último día.';
    }
    if (desde && hasta && hasta < desde) {
        return 'El último día no puede ser anterior al primero.';
    }
    return '';
}

export default function FiltrosEspacios({ resumen, aplicados, facilidades, alAplicar, alLimpiar }) {
    const [borrador, setBorrador] = useState(aplicados);
    const [error, setError] = useState('');
    const [hoy] = useState(() => fechaATexto(new Date()));
    const [abierto, setAbierto] = useState(false);

    const activos = contarFiltros(aplicados);

    const cambiar = (evento) => {
        setBorrador({ ...borrador, [evento.target.name]: evento.target.value });
    };

    const alternarFacilidad = (id) => {
        const ids = borrador.facilidades.includes(id)
            ? borrador.facilidades.filter((actual) => actual !== id)
            : [...borrador.facilidades, id];
        setBorrador({ ...borrador, facilidades: ids });
    };

    const enviar = (evento) => {
        evento.preventDefault();
        const problema = validar(borrador);
        if (problema) {
            setError(problema);
            return;
        }
        setError('');
        alAplicar(borrador);
    };

    const limpiar = () => {
        setBorrador(FILTROS_VACIOS);
        setError('');
        alLimpiar();
    };

    return (
        <>
            <div className="barra-espacios" id="listado">
                <p className="catalogo-conteo" role="status">{resumen}</p>
                <button
                    type="button"
                    className={abierto ? 'boton-filtros activo' : 'boton-filtros'}
                    aria-expanded={abierto}
                    aria-controls="panel-filtros"
                    onClick={() => setAbierto(!abierto)}
                >
                    <SlidersHorizontal size={18} aria-hidden="true" />
                    Filtros
                    {activos > 0 && <span className="filtros-contador">{activos}</span>}
                </button>
            </div>

            <div id="panel-filtros" className={abierto ? 'filtros-panel abierto' : 'filtros-panel'} inert={!abierto}>
                <div className="filtros-panel-interior">
                    <form className="filtros-formulario" onSubmit={enviar}>
                        <div className="filtros-fila">
                            <label className="filtro-campo filtro-corto">
                                Capacidad mínima
                                <input
                                    type="number" name="capacidad_min" min="1" placeholder="Personas"
                                    value={borrador.capacidad_min} onChange={cambiar}
                                />
                            </label>

                            <label className="filtro-campo filtro-medio">
                                Modalidad
                                <select name="modalidad" value={borrador.modalidad} onChange={cambiar}>
                                    <option value="">Cualquiera</option>
                                    <option value="hora">Por hora</option>
                                    <option value="dia">Day pass</option>
                                </select>
                            </label>

                            <label className="filtro-campo filtro-corto">
                                Precio mínimo
                                <input type="number" name="precio_min" min="0" placeholder="Q" value={borrador.precio_min} onChange={cambiar} />
                            </label>

                            <label className="filtro-campo filtro-corto">
                                Precio máximo
                                <input type="number" name="precio_max" min="0" placeholder="Q" value={borrador.precio_max} onChange={cambiar} />
                            </label>

                            <label className="filtro-campo filtro-medio">
                                Libre desde
                                <input type="date" name="desde" min={hoy} value={borrador.desde} onChange={cambiar} />
                            </label>

                            <label className="filtro-campo filtro-medio">
                                Libre hasta
                                <input type="date" name="hasta" min={borrador.desde || hoy} value={borrador.hasta} onChange={cambiar} />
                            </label>
                        </div>

                        <p className="filtro-ayuda">
                            {AYUDA_PRECIO[borrador.modalidad]} Las fechas muestran solo los espacios sin reservas durante todo ese período.
                        </p>

                        <fieldset className="filtro-grupo">
                            <legend>Facilidades</legend>
                            {facilidades.length === 0 ? (
                                <p className="filtro-ayuda">Todavía no hay facilidades para filtrar.</p>
                            ) : (
                                <>
                                    <div className="filtro-opciones">
                                        {facilidades.map((facilidad) => (
                                            <label key={facilidad.id_facilidad} className="filtro-opcion">
                                                <input
                                                    type="checkbox"
                                                    checked={borrador.facilidades.includes(facilidad.id_facilidad)}
                                                    onChange={() => alternarFacilidad(facilidad.id_facilidad)}
                                                />
                                                <span className="filtro-marca" aria-hidden="true">
                                                    <Check size={12} strokeWidth={3} />
                                                </span>
                                                {facilidad.nombre}
                                            </label>
                                        ))}
                                    </div>
                                    <p className="filtro-ayuda">El espacio debe tener todas las que marques.</p>
                                </>
                            )}
                        </fieldset>

                        {error && <p role="alert">{error}</p>}

                        <div className="filtros-acciones">
                            <button type="submit" className="boton">Buscar</button>
                            <button type="button" className="boton boton-secundario" onClick={limpiar}>Limpiar</button>
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
}