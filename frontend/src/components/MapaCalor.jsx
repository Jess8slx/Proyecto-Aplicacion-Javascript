const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const CORTOS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

const HORA_MINIMA_VISIBLE = 7;
const HORA_MAXIMA_VISIBLE = 17;

const horaTexto = (hora) => `${String(hora).padStart(2, '0')}:00`;
const etiquetaReservas = (cantidad) => `${cantidad} ${cantidad === 1 ? 'reserva' : 'reservas'}`;

export default function MapaCalor({ calor }) {
    const maximo = Math.max(...calor.flat());

    // Se muestran al menos las horas habituales, y más si hay actividad fuera de ellas
    let primera = HORA_MINIMA_VISIBLE;
    let ultima = HORA_MAXIMA_VISIBLE;
    let pico = null;

    calor.forEach((fila, dia) => {
        fila.forEach((valor, hora) => {
            if (valor === 0) return;
            primera = Math.min(primera, hora);
            ultima = Math.max(ultima, hora);
            if (!pico || valor > pico.valor) pico = { dia, hora, valor };
        });
    });

    const horas = Array.from({ length: ultima - primera + 1 }, (_, i) => primera + i);

    return (
        <div>
            <div className="calor-envoltura">
                <table className="calor">
                    <caption className="solo-lectores">Reservas por hora según el día de la semana</caption>
                    <thead>
                        <tr>
                            <th scope="col"><span className="solo-lectores">Día</span></th>
                            {horas.map((hora) => (
                                <th key={hora} scope="col">{String(hora).padStart(2, '0')}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {calor.map((fila, dia) => (
                            <tr key={DIAS[dia]}>
                                <th scope="row">{CORTOS[dia]}</th>
                                {horas.map((hora) => {
                                    const valor = fila[hora];
                                    return (
                                        <td
                                            key={hora}
                                            style={{ '--nivel': maximo === 0 ? 0 : valor / maximo }}
                                            title={`${DIAS[dia]} ${horaTexto(hora)}: ${etiquetaReservas(valor)}`}
                                        >
                                            {valor > 0 ? valor : <span className="solo-lectores">0</span>}
                                        </td>
                                    );
                                })}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="calor-leyenda" aria-hidden="true">
                Menos <span className="calor-escala" /> Más
            </div>

            <p className="calor-pico">
                {pico
                    ? `Franja más ocupada: ${DIAS[pico.dia].toLowerCase()} de ${horaTexto(pico.hora)} a ${horaTexto(pico.hora + 1)} (${etiquetaReservas(pico.valor)}).`
                    : 'Todavía no hay reservas por hora en este periodo.'}
            </p>
        </div>
    );
}