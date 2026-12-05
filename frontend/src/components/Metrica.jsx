import { useNumeroAnimado } from '../hooks/useNumeroAnimado';

export default function Metrica({ titulo, valor, formato, nota }) {
    const mostrado = useNumeroAnimado(valor);

    return (
        <div className="metrica">
            <p className="metrica-titulo">{titulo}</p>
            <p className="metrica-valor">{formato(mostrado)}</p>
            <p className="metrica-nota">{nota}</p>
        </div>
    );
}