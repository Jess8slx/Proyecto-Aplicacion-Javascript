import { Plus } from 'lucide-react';
import Seccion from './Seccion';

const PREGUNTAS = [
    {
        pregunta: '¿Necesito una cuenta para reservar?',
        respuesta: 'Puedes ver los espacios, sus facilidades y su calendario sin cuenta. Para reservar necesitas iniciar sesión.'
    },
    {
        pregunta: '¿Puedo cancelar una reserva?',
        respuesta: 'Sí, desde "Mis reservas" y mientras no haya empezado. Al cancelar, el horario queda libre para otras personas.'
    },
    {
        pregunta: '¿Qué pasa si dos personas reservan lo mismo a la vez?',
        respuesta: 'Solo una reserva se confirma. A la otra persona se le avisa que el horario ya está ocupado, y puede elegir otro.'
    },
    {
        pregunta: '¿Cómo sé qué horarios están libres?',
        respuesta: 'En la página de cada espacio hay un calendario de ocupación. También puedes usar el filtro "Libre entre estos días" en el listado.'
    },
    {
        pregunta: '¿En qué zona horaria se muestran los horarios?',
        respuesta: 'En la hora de tu dispositivo. Internamente todo se guarda en hora universal (UTC), así nadie se confunde por la zona.'
    }
];

export default function PreguntasFrecuentes() {
    return (
        <Seccion
            id="preguntas"
            numero="05"
            etiqueta="Q&A"
            titulo="Preguntas frecuentes"
            descripcion="Lo que más nos preguntan antes de reservar."
            variante="suave"
        >
            <div className="preguntas">
                {PREGUNTAS.map(({ pregunta, respuesta }) => (
                    <details key={pregunta} name="faq" className="pregunta">
                        <summary>
                            {pregunta}
                            <Plus className="pregunta-icono" size={22} aria-hidden="true" />
                        </summary>
                        <p>{respuesta}</p>
                    </details>
                ))}
            </div>
        </Seccion>
    );
}