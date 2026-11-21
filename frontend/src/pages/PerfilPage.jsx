import { useAuth } from '../context/useAuth';
import { iniciales, nombreCompleto } from '../utils/usuario';

export default function PerfilPage() {
    const { usuario, esAdmin } = useAuth();

    return (
        <main className="contenido pagina-perfil">
            <h1>Mi perfil</h1>
            <div className="perfil-tarjeta">
                <span className="avatar avatar-grande" aria-hidden="true">{iniciales(usuario)}</span>
                <dl className="perfil-datos">
                    <div><dt>Nombre</dt><dd>{nombreCompleto(usuario)}</dd></div>
                    {usuario.correo && <div><dt>Correo</dt><dd>{usuario.correo}</dd></div>}
                    <div><dt>Tipo de cuenta</dt><dd>{esAdmin ? 'Administrador' : 'Cliente'}</dd></div>
                </dl>
            </div>
        </main>
    );
}