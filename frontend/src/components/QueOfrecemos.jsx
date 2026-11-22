import { Building2, Clock, Coffee, Receipt, ShieldCheck, Wifi } from 'lucide-react';
import Seccion from './Seccion';

const SERVICIOS = [
    {
        icono: Clock,
        titulo: 'Por hora o por día',
        texto: 'Cada espacio indica si se renta por hora, por día o de las dos formas.'
    },
    {
        icono: ShieldCheck,
        titulo: 'Sin reservas duplicadas',
        texto: 'Si el horario ya fue tomado, lo sabés en el momento de reservar.'
    },
    {
        icono: Receipt,
        titulo: 'Precio claro',
        texto: 'Ves el costo total antes de confirmar tu reserva.'
    },
    {
        icono: Building2,
        titulo: 'Un espacio para cada necesidad',
        texto: 'Oficinas privadas, salas de reunión, áreas comunes y escritorios.'
    },
    {
        icono: Wifi,
        titulo: 'Internet de alta velocidad',
        texto: 'Conexión estable para videollamadas y trabajo en línea.'
    },
    {
        icono: Coffee,
        titulo: 'Café y agua incluidos',
        texto: 'Un espacio cómodo para trabajar durante todo el día.'
    }
];

export default function QueOfrecemos() {
    return (
        <Seccion
            id="ofrecemos"
            numero="01"
            etiqueta="Qué ofrecemos"
            titulo="Un lugar pensado para trabajar sin distracciones"
            descripcion="Reserva en minutos y sabes exactamente qué estás contratando."
            variante="blanca"
        >
            <ul className="beneficios">
                {SERVICIOS.map(({ icono: Icono, titulo, texto }) => (
                    <li key={titulo} className="beneficio">
                        <span className="beneficio-icono">
                            <Icono size={26} strokeWidth={1.75} aria-hidden="true" />
                        </span>
                        <h3>{titulo}</h3>
                        <p>{texto}</p>
                    </li>
                ))}
            </ul>
        </Seccion>
    );
}
