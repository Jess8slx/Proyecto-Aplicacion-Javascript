import { Link } from 'react-router';
import { Check, Clock, Sun } from 'lucide-react';
import Seccion from './Seccion';
import { irAlListado } from '../utils/secciones';

const MODALIDADES = [
    {
        clave: 'hora',
        icono: Clock,
        titulo: 'Por hora',
        texto: 'Reserva uno o varios bloques de hora completa. Ideal para reuniones, llamadas o una sesión de trabajo puntual.',
        puntos: [
            'La duración se cuenta en horas exactas',
            'Pagas la tarifa por hora del espacio',
            'Eliges el horario en el calendario de cada espacio'
        ]
    },
    {
        clave: 'dia',
        icono: Sun,
        titulo: 'Day pass',
        texto: 'Reserva uno o más días completos de acceso. Pensado para quien trabaja toda la jornada en el mismo lugar.',
        puntos: [
            'La duración se cuenta en días completos',
            'Pagas la tarifa de day pass del espacio',
            'Ves de un vistazo los días libres en el calendario'
        ]
    }
];

export default function Modalidades() {
    return (
        <Seccion
            id="modalidades"
            numero="03"
            etiqueta="Modalidades"
            titulo="Reserva según tus necesidades"
            descripcion="Cada espacio indica si se puede reservar por hora, como day pass o de las dos formas."
            variante="pastel"
        >
            <div className="modalidades-lista">
                {MODALIDADES.map(({ clave, icono: Icono, titulo, texto, puntos }) => (
                    <article key={clave} className="modalidad-tarjeta">
                        <span className="beneficio-icono"><Icono size={26} strokeWidth={1.75} aria-hidden="true" /></span>
                        <h3>{titulo}</h3>
                        <p>{texto}</p>
                        <ul>
                            {puntos.map((punto) => (
                                <li key={punto}><Check size={18} aria-hidden="true" />{punto}</li>
                            ))}
                        </ul>
                        <Link to={`/?modalidad=${clave}`} className="boton boton-secundario" onClick={irAlListado}>
                            Ver espacios {clave === 'hora' ? 'por hora' : 'con day pass'}
                        </Link>
                    </article>
                ))}
            </div>
        </Seccion>
    );
}