import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { AvisoDemo } from '../components/AvisoDemo';
import { Button } from '../components/Button';
import { Chip } from '../components/Chip';
import { Modal } from '../components/Modal';
import { SelectField } from '../components/SelectField';
import { StateView } from '../components/StateView';
import { TextField } from '../components/TextField';
import { Toast } from '../components/Toast';
import { useAuth } from '../context/AuthContext';
import { consola } from '../services/consola';
import type { MesaConfig, RolUsuario, UsuarioGestion } from '../types/mesaclick';
import { esCorreo } from '../validaciones';

type Seccion = 'MESAS' | 'USUARIOS';

// HU-06: el administrador configura las mesas del salón y las cuentas del personal
export function ManagementPage() {
  const { usuario } = useAuth();
  const [seccion, setSeccion] = useState<Seccion>('MESAS');
  const [aviso, setAviso] = useState<string | null>(null);
  const cerrarAviso = useCallback(() => setAviso(null), []);

  // El menú ya oculta esta pantalla al personal; esto cubre a quien escriba la dirección a mano
  if (usuario?.rol !== 'ADMIN') {
    return <StateView tipo="error" mensaje="Solo un administrador puede gestionar las mesas y los usuarios." />;
  }

  return (
    <section>
      <div className="page__head">
        <div>
          <h1>Gestión</h1>
          <p className="muted">Configura las mesas del salón y las cuentas del personal.</p>
        </div>
      </div>

      <AvisoDemo />

      <div className="chips chips--filtros">
        <Chip activo={seccion === 'MESAS'} onClick={() => setSeccion('MESAS')}>▦ Mesas</Chip>
        <Chip activo={seccion === 'USUARIOS'} onClick={() => setSeccion('USUARIOS')}>☺ Usuarios</Chip>
      </div>

      {seccion === 'MESAS' ? <Mesas onAviso={setAviso} /> : <Usuarios idPropio={usuario.idUsuario} onAviso={setAviso} />}

      <Toast mensaje={aviso} onClose={cerrarAviso} />
    </section>
  );
}

// Carga una lista con sus estados de carga y error
function useLista<T>(cargarDatos: () => Promise<T[]>) {
  const [datos, setDatos] = useState<T[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      setDatos(await cargarDatos());
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setCargando(false);
    }
  }, [cargarDatos]);

  useEffect(() => { cargar(); }, [cargar]);
  return { datos, cargando, error, cargar };
}

// ===== Mesas =====

function Mesas({ onAviso }: { onAviso: (m: string) => void }) {
  const { datos: mesas, cargando, error, cargar } = useLista(consola.mesas);
  const [editando, setEditando] = useState<MesaConfig | 'nueva' | null>(null);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);
  const [procesando, setProcesando] = useState<number | null>(null);
  const cerrar = useCallback(() => setEditando(null), []);

  const alternar = async (m: MesaConfig) => {
    setProcesando(m.idMesa);
    setErrorAccion(null);
    try {
      await consola.modificarMesa(m.idMesa, { activa: !m.activa });
      onAviso(`Mesa ${m.numero} ${m.activa ? 'desactivada' : 'activada'}`);
      await cargar();
    } catch (err) {
      setErrorAccion((err as Error).message);
    } finally {
      setProcesando(null);
    }
  };

  if (cargando) return <StateView tipo="cargando" mensaje="Cargando las mesas…" />;
  if (error) return <StateView tipo="error" mensaje={error} onReintentar={cargar} />;

  const activas = mesas.filter((m) => m.activa);
  const asientos = activas.reduce((total, m) => total + m.capacidad, 0);

  return (
    <>
      <div className="seccion__cabeza">
        <p className="muted-sm">{activas.length} de {mesas.length} mesas activas · {asientos} asientos disponibles</p>
        <Button onClick={() => setEditando('nueva')}>+ Nueva mesa</Button>
      </div>
      {errorAccion && <p className="alert seccion__error">{errorAccion}</p>}

      {mesas.length === 0 ? (
        <div className="card"><StateView tipo="vacio" mensaje="Todavía no hay mesas registradas." /></div>
      ) : (
        <div className="mesas-admin">
          {mesas.map((m) => (
            <article key={m.idMesa} className={`card mesa-admin ${m.activa ? '' : 'mesa-admin--inactiva'}`}>
              <div className="mesa-admin__numero">{m.numero}</div>
              <div className="mesa-admin__info">
                <strong>Mesa {m.numero}</strong>
                <span>{m.capacidad} {m.capacidad === 1 ? 'persona' : 'personas'}</span>
                <span className={`pildora ${m.activa ? 'pildora--ok' : 'pildora--gris'}`}>{m.activa ? 'Activa' : 'Inactiva'}</span>
              </div>
              <div className="mesa-admin__acciones">
                <button type="button" className="accion" onClick={() => setEditando(m)}>Editar</button>
                <button type="button" className={`accion ${m.activa ? 'accion--peligro' : ''}`} onClick={() => alternar(m)} disabled={procesando === m.idMesa}>
                  {procesando === m.idMesa ? '…' : m.activa ? 'Desactivar' : 'Activar'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
      <p className="hint">Las mesas inactivas no aparecen en el plano ni se asignan a reservas nuevas.</p>

      <Modal titulo={editando === 'nueva' ? 'Nueva mesa' : `Editar mesa ${editando?.numero ?? ''}`} abierto={editando !== null} onCerrar={cerrar}>
        {editando !== null && (
          <FormMesa
            key={editando === 'nueva' ? 'nueva' : editando.idMesa}
            mesa={editando === 'nueva' ? null : editando}
            sugerido={Math.max(0, ...mesas.map((m) => m.numero)) + 1}
            onGuardada={(mensaje) => { setEditando(null); onAviso(mensaje); cargar(); }}
            onCancelar={cerrar}
          />
        )}
      </Modal>
    </>
  );
}

interface FormMesaProps {
  mesa: MesaConfig | null;
  sugerido: number;
  onGuardada: (mensaje: string) => void;
  onCancelar: () => void;
}

// MESAS: número único mayor que cero y capacidad mayor que cero
function FormMesa({ mesa, sugerido, onGuardada, onCancelar }: FormMesaProps) {
  const [numero, setNumero] = useState(String(mesa?.numero ?? sugerido));
  const [capacidad, setCapacidad] = useState(String(mesa?.capacidad ?? 4));
  const [errores, setErrores] = useState<{ numero?: string; capacidad?: string; general?: string }>({});
  const [enviando, setEnviando] = useState(false);

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    const n = Number(numero);
    const c = Number(capacidad);
    const nuevos: typeof errores = {};
    if (!Number.isInteger(n) || n <= 0) nuevos.numero = 'Escribe un número entero mayor que cero.';
    if (!Number.isInteger(c) || c <= 0) nuevos.capacidad = 'Escribe una capacidad mayor que cero.';
    else if (c > 20) nuevos.capacidad = 'Máximo 20 personas por mesa.';
    setErrores(nuevos);
    if (Object.keys(nuevos).length > 0) return;

    setEnviando(true);
    try {
      if (mesa) {
        await consola.modificarMesa(mesa.idMesa, { numero: n, capacidad: c });
        onGuardada(`Mesa ${n} actualizada`);
      } else {
        await consola.crearMesa({ numero: n, capacidad: c });
        onGuardada(`Mesa ${n} creada`);
      }
    } catch (err) {
      setErrores({ general: (err as Error).message });
      setEnviando(false);
    }
  };

  return (
    <form className="form" onSubmit={enviar} noValidate>
      <div className="form__row">
        <TextField etiqueta="Número de mesa" name="numero" type="number" min={1} inputMode="numeric" value={numero} onChange={(e) => { setNumero(e.target.value); setErrores((p) => ({ ...p, numero: undefined })); }} error={errores.numero} />
        <TextField etiqueta="Capacidad (personas)" name="capacidad" type="number" min={1} max={20} inputMode="numeric" value={capacidad} onChange={(e) => { setCapacidad(e.target.value); setErrores((p) => ({ ...p, capacidad: undefined })); }} error={errores.capacidad} />
      </div>
      {mesa && <p className="hint">Cambiar la capacidad no mueve las reservas que ya tiene la mesa.</p>}
      {errores.general && <p className="alert">{errores.general}</p>}
      <div className="modal__botones">
        <Button type="button" variante="fantasma" onClick={onCancelar} disabled={enviando}>Volver</Button>
        <Button type="submit" disabled={enviando}>{enviando ? 'Guardando…' : mesa ? 'Guardar cambios' : 'Crear mesa'}</Button>
      </div>
    </form>
  );
}

// ===== Usuarios =====

const ROLES: { valor: RolUsuario; texto: string }[] = [
  { valor: 'PERSONAL', texto: 'Personal (recepción y salón)' },
  { valor: 'ADMIN', texto: 'Administrador' },
];

function Usuarios({ idPropio, onAviso }: { idPropio: number; onAviso: (m: string) => void }) {
  const { datos: usuarios, cargando, error, cargar } = useLista(consola.usuarios);
  const [editando, setEditando] = useState<UsuarioGestion | 'nuevo' | null>(null);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);
  const [procesando, setProcesando] = useState<number | null>(null);
  const cerrar = useCallback(() => setEditando(null), []);

  const alternar = async (u: UsuarioGestion) => {
    setProcesando(u.idUsuario);
    setErrorAccion(null);
    try {
      await consola.modificarUsuario(u.idUsuario, { activo: !u.activo });
      onAviso(`${u.nombre} ${u.activo ? 'ya no puede entrar al panel' : 'puede entrar al panel'}`);
      await cargar();
    } catch (err) {
      setErrorAccion((err as Error).message);
    } finally {
      setProcesando(null);
    }
  };

  if (cargando) return <StateView tipo="cargando" mensaje="Cargando los usuarios…" />;
  if (error) return <StateView tipo="error" mensaje={error} onReintentar={cargar} />;

  return (
    <>
      <div className="seccion__cabeza">
        <p className="muted-sm">{usuarios.filter((u) => u.activo).length} cuentas con acceso al panel</p>
        <Button onClick={() => setEditando('nuevo')}>+ Nuevo usuario</Button>
      </div>
      {errorAccion && <p className="alert seccion__error">{errorAccion}</p>}

      <div className="card table-wrap">
        {usuarios.length === 0 ? (
          <StateView tipo="vacio" mensaje="Todavía no hay usuarios registrados." />
        ) : (
          <table className="table table--consola">
            <thead>
              <tr><th>Nombre</th><th>Rol</th><th>Acceso</th><th><span className="sr-only">Acciones</span></th></tr>
            </thead>
            <tbody>
              {usuarios.map((u) => {
                const propio = u.idUsuario === idPropio;
                return (
                  <tr key={u.idUsuario}>
                    <td className="celda-principal">
                      <strong>{u.nombre}{propio && <span className="tu"> (tú)</span>}</strong>
                      <small>{u.correo}</small>
                      <small className="solo-movil">{u.rol === 'ADMIN' ? 'Administrador' : 'Personal'}</small>
                    </td>
                    <td className="celda-dato">{u.rol === 'ADMIN' ? 'Administrador' : 'Personal'}</td>
                    <td className="celda-estado">
                      <span className={`pildora ${u.activo ? 'pildora--ok' : 'pildora--gris'}`}>{u.activo ? 'Activo' : 'Inactivo'}</span>
                    </td>
                    <td className="celda-acciones">
                      <button type="button" className="accion" onClick={() => setEditando(u)}>Editar</button>
                      {/* Nadie puede quitarse el acceso a sí mismo y quedar fuera del panel */}
                      {!propio && (
                        <button type="button" className={`accion ${u.activo ? 'accion--peligro' : ''}`} onClick={() => alternar(u)} disabled={procesando === u.idUsuario}>
                          {procesando === u.idUsuario ? '…' : u.activo ? 'Desactivar' : 'Activar'}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <Modal titulo={editando === 'nuevo' ? 'Nuevo usuario' : `Editar a ${editando?.nombre ?? ''}`} abierto={editando !== null} onCerrar={cerrar}>
        {editando !== null && (
          <FormUsuario
            key={editando === 'nuevo' ? 'nuevo' : editando.idUsuario}
            usuario={editando === 'nuevo' ? null : editando}
            esPropio={editando !== 'nuevo' && editando.idUsuario === idPropio}
            onGuardado={(mensaje) => { setEditando(null); onAviso(mensaje); cargar(); }}
            onCancelar={cerrar}
          />
        )}
      </Modal>
    </>
  );
}

interface FormUsuarioProps {
  usuario: UsuarioGestion | null;
  esPropio: boolean;
  onGuardado: (mensaje: string) => void;
  onCancelar: () => void;
}

// USUARIOS: nombre ≤ 100, correo único ≤ 150 y rol. La contraseña solo se pide al crear la cuenta.
function FormUsuario({ usuario, esPropio, onGuardado, onCancelar }: FormUsuarioProps) {
  const [datos, setDatos] = useState({
    nombre: usuario?.nombre ?? '',
    correo: usuario?.correo ?? '',
    rol: usuario?.rol ?? ('PERSONAL' as RolUsuario),
    password: '',
  });
  const [errores, setErrores] = useState<Partial<Record<keyof typeof datos | 'general', string>>>({});
  const [enviando, setEnviando] = useState(false);

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    const nuevos: typeof errores = {};
    if (!datos.nombre.trim()) nuevos.nombre = 'Escribe el nombre.';
    else if (datos.nombre.length > 100) nuevos.nombre = 'Máximo 100 caracteres.';
    if (!datos.correo.trim()) nuevos.correo = 'Escribe el correo.';
    else if (datos.correo.length > 150 || !esCorreo(datos.correo)) nuevos.correo = 'Correo no válido.';
    if (!usuario && datos.password.length < 8) nuevos.password = 'Mínimo 8 caracteres.';
    setErrores(nuevos);
    if (Object.keys(nuevos).length > 0) return;

    setEnviando(true);
    try {
      const comunes = { nombre: datos.nombre.trim(), correo: datos.correo.trim(), rol: datos.rol };
      if (usuario) {
        await consola.modificarUsuario(usuario.idUsuario, comunes);
        onGuardado(`Datos de ${comunes.nombre} actualizados`);
      } else {
        await consola.crearUsuario({ ...comunes, password: datos.password });
        onGuardado(`Cuenta de ${comunes.nombre} creada`);
      }
    } catch (err) {
      setErrores({ general: (err as Error).message });
      setEnviando(false);
    }
  };

  return (
    <form className="form" onSubmit={enviar} noValidate>
      <TextField etiqueta="Nombre completo" name="nombre" autoComplete="off" value={datos.nombre} onChange={(e) => { setDatos({ ...datos, nombre: e.target.value }); setErrores((p) => ({ ...p, nombre: undefined })); }} error={errores.nombre} maxLength={100} />
      <TextField etiqueta="Correo" name="correo" type="email" autoComplete="off" value={datos.correo} onChange={(e) => { setDatos({ ...datos, correo: e.target.value }); setErrores((p) => ({ ...p, correo: undefined })); }} error={errores.correo} maxLength={150} />
      <SelectField
        etiqueta="Rol"
        name="rol"
        value={datos.rol}
        onChange={(e) => setDatos({ ...datos, rol: e.target.value as RolUsuario })}
        opciones={ROLES}
        disabled={esPropio}
      />
      {esPropio && <p className="hint">No puedes cambiar tu propio rol, para no perder el acceso a esta pantalla.</p>}
      {!usuario && (
        <TextField etiqueta="Contraseña inicial" name="password" type="password" autoComplete="new-password" value={datos.password} onChange={(e) => { setDatos({ ...datos, password: e.target.value }); setErrores((p) => ({ ...p, password: undefined })); }} error={errores.password} />
      )}
      {errores.general && <p className="alert">{errores.general}</p>}
      <div className="modal__botones">
        <Button type="button" variante="fantasma" onClick={onCancelar} disabled={enviando}>Volver</Button>
        <Button type="submit" disabled={enviando}>{enviando ? 'Guardando…' : usuario ? 'Guardar cambios' : 'Crear usuario'}</Button>
      </div>
    </form>
  );
}
