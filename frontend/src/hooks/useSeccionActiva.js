import { useEffect, useState } from 'react';


export function useSeccionActiva(ids) {
    const [activa, setActiva] = useState(null);

    useEffect(() => {
        let pendiente = false;

        const calcular = () => {
            pendiente = false;
            const linea = window.innerHeight * 0.35;
            let actual = null;

            for (const id of ids) {
                const elemento = document.getElementById(id);
                if (elemento && elemento.getBoundingClientRect().top <= linea) actual = id;
            }


            const alFinal = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
            if (alFinal) actual = ids[ids.length - 1];

            setActiva(actual);
        };

        const programar = () => {
            if (pendiente) return;
            pendiente = true;
            requestAnimationFrame(calcular);
        };

        programar();
        window.addEventListener('scroll', programar, { passive: true });
        window.addEventListener('resize', programar);

        return () => {
            window.removeEventListener('scroll', programar);
            window.removeEventListener('resize', programar);
        };
    }, [ids]);

    return activa;
}