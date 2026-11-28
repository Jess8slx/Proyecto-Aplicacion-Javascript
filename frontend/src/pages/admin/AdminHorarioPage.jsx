import { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Save, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/useAuth';
import {
    obtenerHorario, guardarSemanal, guardarEspecial, eliminarEspecial
} from '../../services/horarioService';

// Lunes primero; el número es el día de la semana del backend (0 = domingo)
const DIAS = [
    { n: 1, nombre: 'Lunes' }, { n: 2, nombre: 'Martes' }, { n: 3, nombre: 'Miércoles' },
    { n: 4, nombre: 'Jueves' }, { n: 5, nombre: 'Viernes' }, { n: 6, nombre: 'Sábado' },
    { n: 0, nombre: 'Domingo' }
];
const CABECERA_CALENDARIO = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do'];
const APERTURA = '08:00';
const CIERRE = '18:00';
const PLANTILLA = DIAS.map(({ n }) => ({
    dia_semana: n, cerrado: n === 0, hora_apertura: APERTURA, hora_cierre: CIERRE
}));

const formatoFecha = new Intl.DateTimeFormat('es', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
const formatoMes = new Intl.DateTimeFormat('es', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const capitalizar = (texto) => texto.charAt(0).toUpperCase() + texto.slice(1);
const clave = (anio, mes, dia) => `${anio}-${String(mes + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
const fechaDeClave = (texto) => new Date(`${texto}T00:00:00Z`);
const rangoValido = (fila) => fila.cerrado || fila.hora_apertura < fila.hora_cierre;
const firma = (filas) => filas
    .map((f) => `${f.dia_semana}|${f.cerrado}|${f.cerrado ? '' : f.hora_apertura}|${f.cerrado ? '' : f.hora_cierre}`)
    .join(';');

// El backend guarda 00:00 en los días cerrados; al reabrirlos conviene un horario razonable
function normalizarSemanal(semanal) {
    if (semanal.length !== 7) return { filas: PLANTILLA, guardado: false };
    const filas = DIAS.map(({ n }) => {
        const fila = semanal.find((d) => d.dia_semana === n);
        return fila.cerrado ? { ...fila, hora_apertura: APERTURA, hora_cierre: CIERRE } : fila;
    });
    return { filas, guardado: true };
}

export default function AdminHorarioPage() {
    const { token } = useAuth();

    const [estado, setEstado] = useState({ cargando: true, error: '' });
    const [intento, setIntento] = useState(0);
    const [filas, setFilas] = useState(PLANTILLA);       // lo que se está editando
    const [guardada, setGuardada] = useState(PLANTILLA); // lo que está vigente en el servidor
    const [hayHorario, setHayHorario] = useState(false);
    const [especiales, setEspeciales] = useState([]);
    const [guardando, setGuardando] = useState(false);
    const [aviso, setAviso] = useState(null);
    const [mes, setMes] = useState(() => {
        const hoy = new Date();
        return { anio: hoy.getUTCFullYear(), mes: hoy.getUTCMonth() };
    });
    const [seleccion, setSeleccion] = useState(null);
    const [formDia, setFormDia] = useState(null);

    const aplicar = useCallback((datos) => {
        const { filas: nuevas, guardado } = normalizarSemanal(datos.semanal);
        setFilas(nuevas);
        setGuardada(nuevas);
        setHayHorario(guardado);
        setEspeciales(datos.especiales);
    }, []);

    useEffect(() => {
        let activo = true;
        obtenerHorario()
            .then((datos) => {
                if (!activo) return;
                aplicar(datos);
                setEstado({ cargando: false, error: '' });
            })
            .catch((error) => {
                if (activo) setEstado({ cargando: false, error: error.message });
            });
        return () => { activo = false; };
    }, [aplicar, intento]);

    function reintentar() {
        setEstado({ cargando: true, error: '' });
        setIntento((n) => n + 1);
    }

    // ---------- Semana ----------
    const cambiar = (n, cambios) =>
        setFilas((actuales) => actuales.map((f) => (f.dia_semana === n ? { ...f, ...cambios } : f)));

    const copiarLunes = () => {
        const lunes = filas.find((f) => f.dia_semana === 1);
        setFilas((actuales) => actuales.map((f) => (
            f.cerrado ? f : { ...f, hora_apertura: lunes.hora_apertura, hora_cierre: lunes.hora_cierre }
        )));
    };

    const semanaValida = filas.every(rangoValido);
    const semanaSinCambios = hayHorario && firma(filas) === firma(guardada);

    async function guardarSemana() {
        setGuardando(true);
        setAviso(null);
        try {
            aplicar(await guardarSemanal(filas, token));
            setAviso({ tipo: 'ok', texto: 'Horario semanal guardado. Las reservas ya se validan con él.' });
        } catch (error) {
            setAviso({ tipo: 'error', texto: error.message });
        } finally {
            setGuardando(false);
        }
    }

    // ---------- Calendario ----------
    const porFecha = useMemo(() => new Map(especiales.map((e) => [e.fecha, e])), [especiales]);

    const celdas = useMemo(() => {
        const primero = new Date(Date.UTC(mes.anio, mes.mes, 1));
        const total = new Date(Date.UTC(mes.anio, mes.mes + 1, 0)).getUTCDate();
        const hueco = (primero.getUTCDay() + 6) % 7; // semana que empieza en lunes
        return [...Array(hueco).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)];
    }, [mes]);

    function estadoDia(texto) {
        const especial = porFecha.get(texto);
        if (especial) {
            return especial.cerrado
                ? { tipo: 'cerrado', etiqueta: 'Cerrado', especial: true }
                : { tipo: 'reducido', etiqueta: `${especial.hora_apertura}–${especial.hora_cierre}`, especial: true };
        }
        const fila = hayHorario ? guardada.find((f) => f.dia_semana === fechaDeClave(texto).getUTCDay()) : null;
        if (!fila) return { tipo: 'abierto', etiqueta: '' };
        return fila.cerrado
            ? { tipo: 'cerrado', etiqueta: 'Cerrado' }
            : { tipo: 'abierto', etiqueta: `${fila.hora_apertura}–${fila.hora_cierre}` };
    }

    const moverMes = (delta) => {
        const fecha = new Date(Date.UTC(mes.anio, mes.mes + delta, 1));
        setMes({ anio: fecha.getUTCFullYear(), mes: fecha.getUTCMonth() });
    };

    function elegirDia(texto) {
        const especial = porFecha.get(texto);
        setSeleccion(texto);
        setAviso(null);
        setFormDia({
            modo: especial && !especial.cerrado ? 'reducido' : 'cerrado',
            hora_apertura: especial?.hora_apertura ?? APERTURA,
            hora_cierre: especial?.hora_cierre ?? CIERRE,
            motivo: especial?.motivo ?? ''
        });
    }

    const diaValido = formDia && (formDia.modo === 'cerrado' || formDia.hora_apertura < formDia.hora_cierre);

    async function guardarDia() {
        setGuardando(true);
        setAviso(null);
        try {
            const respuesta = await guardarEspecial({
                fecha: seleccion,
                cerrado: formDia.modo === 'cerrado',
                hora_apertura: formDia.hora_apertura,
                hora_cierre: formDia.hora_cierre,
                motivo: formDia.motivo
            }, token);
            setEspeciales(respuesta.especiales); // no toca la semana que se esté editando
            setAviso({ tipo: 'ok', texto: 'Día guardado' });
        } catch (error) {
            setAviso({ tipo: 'error', texto: error.message });
        } finally {
            setGuardando(false);
        }
    }

    async function quitarDia() {
        setGuardando(true);
        setAviso(null);
        try {
            await eliminarEspecial(seleccion, token);
            setEspeciales((actuales) => actuales.filter((e) => e.fecha !== seleccion));
            setSeleccion(null);
            setFormDia(null);
            setAviso({ tipo: 'ok', texto: 'Excepción eliminada: el día vuelve a seguir el horario semanal' });
        } catch (error) {
            setAviso({ tipo: 'error', texto: error.message });
        } finally {
            setGuardando(false);
        }
    }

    // ---------- Render ----------
    return (
        <>
            <header className="admin-cabecera">
                <h1>Horario del establecimiento</h1>
                <p>
                    Define cuándo abre el local. Las reservas en días cerrados o fuera de horario
                    se rechazan automáticamente, en todos los espacios.
                </p>
            </header>

            {estado.cargando && <p className="admin-estado" role="status">Cargando horario…</p>}

            {estado.error && (
                <div className="admin-error" role="alert">
                    <p>No se pudo cargar el horario: {estado.error}</p>
                    <button type="button" className="boton boton-secundario boton-chico" onClick={reintentar}>
                        Reintentar
                    </button>
                </div>
            )}

            {!estado.cargando && !estado.error && (
                <div className="horario-grid">
                    <section className="admin-panel" aria-labelledby="titulo-semana">
                        <div className="panel-cabecera">
                            <h2 id="titulo-semana">Semana</h2>
                            <button type="button" className="boton boton-secundario boton-chico" onClick={copiarLunes}>
                                Copiar horario del lunes
                            </button>
                        </div>

                        {!hayHorario && (
                            <p className="aviso-suave">
                                Todavía no hay un horario guardado, así que se aceptan reservas a cualquier hora.
                                Guarda uno para activar el bloqueo.
                            </p>
                        )}

                        <ul className="horario-filas">
                            {filas.map((fila) => {
                                const nombre = DIAS.find((d) => d.n === fila.dia_semana).nombre;
                                return (
                                    <li key={fila.dia_semana} className={`horario-fila ${fila.cerrado ? 'es-cerrado' : ''}`}>
                                        <span className="horario-dia">{nombre}</span>
                                        <button
                                            type="button"
                                            role="switch"
                                            aria-checked={!fila.cerrado}
                                            aria-label={`${nombre}: ${fila.cerrado ? 'cerrado' : 'abierto'}`}
                                            className="interruptor"
                                            onClick={() => cambiar(fila.dia_semana, { cerrado: !fila.cerrado })}
                                        >
                                            <span />
                                        </button>
                                        <span className="horario-estado">{fila.cerrado ? 'Cerrado' : 'Abierto'}</span>
                                        <div className="horario-horas">
                                            <input
                                                type="time"
                                                aria-label={`Apertura del ${nombre.toLowerCase()}`}
                                                value={fila.hora_apertura}
                                                disabled={fila.cerrado}
                                                onChange={(e) => cambiar(fila.dia_semana, { hora_apertura: e.target.value })}
                                            />
                                            <span aria-hidden="true">a</span>
                                            <input
                                                type="time"
                                                aria-label={`Cierre del ${nombre.toLowerCase()}`}
                                                value={fila.hora_cierre}
                                                disabled={fila.cerrado}
                                                onChange={(e) => cambiar(fila.dia_semana, { hora_cierre: e.target.value })}
                                            />
                                        </div>
                                        {!rangoValido(fila) && (
                                            <p className="campo-error" role="alert">
                                                El cierre debe ser posterior a la apertura
                                            </p>
                                        )}
                                    </li>
                                );
                            })}
                        </ul>

                        <div className="panel-pie">
                            <button
                                type="button"
                                className="boton"
                                onClick={guardarSemana}
                                disabled={guardando || !semanaValida || semanaSinCambios}
                            >
                                <Save size={18} aria-hidden="true" />
                                {guardando ? 'Guardando…' : 'Guardar horario'}
                            </button>
                        </div>
                    </section>

                    <section className="admin-panel" aria-labelledby="titulo-calendario">
                        <div className="panel-cabecera">
                            <h2 id="titulo-calendario">Días especiales</h2>
                            <div className="calendario-nav">
                                <button type="button" className="boton boton-icono" aria-label="Mes anterior" onClick={() => moverMes(-1)}>
                                    <ChevronLeft size={18} aria-hidden="true" />
                                </button>
                                <span className="calendario-mes" aria-live="polite">
                                    {capitalizar(formatoMes.format(new Date(Date.UTC(mes.anio, mes.mes, 1))))}
                                </span>
                                <button type="button" className="boton boton-icono" aria-label="Mes siguiente" onClick={() => moverMes(1)}>
                                    <ChevronRight size={18} aria-hidden="true" />
                                </button>
                            </div>
                        </div>

                        <div className="calendario-dias">
                            {CABECERA_CALENDARIO.map((d) => (
                                <span key={d} className="hdia-nombre" aria-hidden="true">{d}</span>
                            ))}
                            {celdas.map((dia, indice) => {
                                if (dia === null) return <span key={`hueco-${indice}`} />;
                                const texto = clave(mes.anio, mes.mes, dia);
                                const info = estadoDia(texto);
                                const clases = [
                                    'hdia',
                                    `hdia-${info.tipo}`,
                                    info.especial ? 'hdia-especial' : '',
                                    seleccion === texto ? 'hdia-seleccionado' : ''
                                ].join(' ');
                                return (
                                    <button
                                        key={texto}
                                        type="button"
                                        className={clases}
                                        aria-pressed={seleccion === texto}
                                        aria-label={`${capitalizar(formatoFecha.format(fechaDeClave(texto)))}${info.etiqueta ? `, ${info.etiqueta}` : ''}${info.especial ? ', día especial' : ''}`}
                                        onClick={() => elegirDia(texto)}
                                    >
                                        <span className="hdia-numero">{dia}</span>
                                        {info.etiqueta && <small>{info.etiqueta}</small>}
                                    </button>
                                );
                            })}
                        </div>

                        <ul className="horario-leyenda">
                            <li><span className="muestra muestra-abierto" /> Abierto</li>
                            <li><span className="muestra muestra-cerrado" /> Cerrado</li>
                            <li><span className="muestra muestra-reducido" /> Horario especial</li>
                            <li><span className="horario-punto" /> Excepción del día</li>
                        </ul>

                        {seleccion && formDia ? (
                            <div className="dia-editor" key={seleccion}>
                                <h3>{capitalizar(formatoFecha.format(fechaDeClave(seleccion)))}</h3>

                                <fieldset className="opciones">
                                    <legend className="solo-lectores">Qué pasa este día</legend>
                                    <label>
                                        <input
                                            type="radio" name="modo-dia" checked={formDia.modo === 'cerrado'}
                                            onChange={() => setFormDia({ ...formDia, modo: 'cerrado' })}
                                        />
                                        Cerrado todo el día
                                    </label>
                                    <label>
                                        <input
                                            type="radio" name="modo-dia" checked={formDia.modo === 'reducido'}
                                            onChange={() => setFormDia({ ...formDia, modo: 'reducido' })}
                                        />
                                        Horario especial
                                    </label>
                                </fieldset>

                                {formDia.modo === 'reducido' && (
                                    <div className="horario-horas">
                                        <input
                                            type="time" aria-label="Apertura del día especial"
                                            value={formDia.hora_apertura}
                                            onChange={(e) => setFormDia({ ...formDia, hora_apertura: e.target.value })}
                                        />
                                        <span aria-hidden="true">a</span>
                                        <input
                                            type="time" aria-label="Cierre del día especial"
                                            value={formDia.hora_cierre}
                                            onChange={(e) => setFormDia({ ...formDia, hora_cierre: e.target.value })}
                                        />
                                    </div>
                                )}
                                {!diaValido && (
                                    <p className="campo-error" role="alert">El cierre debe ser posterior a la apertura</p>
                                )}

                                <label className="campo-texto">
                                    Motivo (opcional)
                                    <input
                                        type="text" maxLength={120} placeholder="Ej. Feriado nacional"
                                        value={formDia.motivo}
                                        onChange={(e) => setFormDia({ ...formDia, motivo: e.target.value })}
                                    />
                                </label>

                                <div className="panel-pie">
                                    <button type="button" className="boton boton-chico" onClick={guardarDia} disabled={guardando || !diaValido}>
                                        <Save size={16} aria-hidden="true" />
                                        Guardar día
                                    </button>
                                    {porFecha.has(seleccion) && (
                                        <button type="button" className="boton boton-peligro boton-chico" onClick={quitarDia} disabled={guardando}>
                                            <Trash2 size={16} aria-hidden="true" />
                                            Quitar excepción
                                        </button>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <p className="aviso-suave">Elige un día para cerrarlo o darle un horario especial.</p>
                        )}
                    </section>
                </div>
            )}

            {aviso && (
                <p className={aviso.tipo === 'ok' ? 'mensaje-ok' : 'aviso-error'} role="status">
                    {aviso.texto}
                </p>
            )}
        </>
    );
}