import { Link } from 'react-router';
import { Check } from 'lucide-react';
import Seccion from './Seccion';
import { irAlListado } from '../utils/secciones';

export default function FacilidadesSeccion({ facilidades }) {
    return (
        <Seccion
            id="facilidades"
            numero="04"
            etiqueta="Facilidades"
            titulo="Lo que puede incluir tu espacio"
            descripcion="Cada espacio tiene las suyas. Toca una para ver solo los espacios que la incluyen."
            variante="blanca"
        >
            {facilidades.length === 0 ? (
                <p className="seccion-descripcion">Todavía no hay facilidades registradas.</p>
            ) : (
                <ul className="facilidades-lista">
                    {facilidades.map((facilidad) => (
                        <li key={facilidad.id_facilidad}>
                            <Link
                                to={`/?facilidades=${facilidad.id_facilidad}`}
                                className="facilidad-chip"
                                onClick={irAlListado}
                            >
                                <Check size={18} aria-hidden="true" />
                                {facilidad.nombre}
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </Seccion>
    );
}