import { useEffect, useRef } from 'react';
import { SECCIONES } from '../utils/secciones';

export default function SubNav({ activa }) {
    const lista = useRef(null);


    useEffect(() => {
        const actual = lista.current?.querySelector('[aria-current]');
        if (!actual) return;
        lista.current.scrollTo({
            left: actual.offsetLeft - lista.current.clientWidth / 2 + actual.clientWidth / 2,
            behavior: 'smooth'
        });
    }, [activa]);

    return (
        <nav className="subnav" aria-label="Secciones de la página">
            <ul className="subnav-lista" ref={lista}>
                {SECCIONES.map(({ id, nombre }) => (
                    <li key={id}>
                        <a
                            href={`#${id}`}
                            className="subnav-enlace"
                            aria-current={activa === id ? 'location' : undefined}
                        >
                            {nombre}
                        </a>
                    </li>
                ))}
            </ul>
        </nav>
    );
}