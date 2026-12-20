import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { AvisoDemo } from '../components/AvisoDemo';
import { Button } from '../components/Button';
import { Chip } from '../components/Chip';
import { EstadoReservaPill } from '../components/EstadoReservaPill';
import { Modal } from '../components/Modal';
import { SelectField } from '../components/SelectField';
import { StateView } from '../components/StateView';
import { TextField } from '../components/TextField';
import { Toast } from '../components/Toast';
import { consola } from '../services/consola';
import type { EstadoReserva, ReservaConsola } from '../types/mesaclick';
import { HORARIOS, fechaLarga, hoyISO, proximosDias } from '../utils';
import { validarCliente, type ErroresCliente } from '../validaciones';

type Filtro = 'ACTIVAS' | 'CERRADAS' | 'TODAS';
type Ventana = { tipo: 'crear' } | { tipo: 'editar'; reserva: ReservaConsola } | { tipo: 'cancelar'; reserva: ReservaConsola };

const ACTIVAS: EstadoReserva[] = ['PENDIENTE', 'CONFIRMADA', 'OCUPADA'];
const PERSONAS = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({ valor: n, texto: `${n} ${n === 1 ? 'persona' : 'personas'}` }));
const OPCIONES_HORA = HORARIOS.map((h) => ({ valor: h, texto: h }));
const sePuedeCambiar = (r: ReservaConsola) => r.estado === 'PENDIENTE' || r.estado === 'CONFIRMADA';

// HU-04 y HU-05: el personal lista, crea, modifica y cancela reservas desde la consola
export function ReservationsPage() {
  const dias = proximosDias(7);
  const [fecha, setFecha] = useState(hoyISO());
  const [reservas, setReservas] = useState<ReservaConsola[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filtro, setFiltro] = useState<Filtro>('ACTIVAS');
  const [busqueda, setBusqueda] = useState('');
  const [ventana, setVentana] = useState<Ventana | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const cerrarAviso = useCallback(() => setAviso(null), []);
  const cerrarVentana = useCallback(() => setVentana(null), []);

  const cargar = useCallback(async (dia: string) => {
    setCargando(true);
    setError(null);
    try {
      setReservas(await consola.reservas(dia));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => { cargar(fecha); }, [fecha, cargar]);

  // Tras guardar, muestra el día de la reserva para que el personal la vea en la lista
  const alGuardar = (r: ReservaConsola, mensaje: string) => {
    setVentana(null);
    setAviso(mensaje);
    if (r.fecha !== fecha) setFecha(r.fecha);
    else cargar(fecha);
  };

  const filas = reservas.filter((r) => {
    const enFiltro = filtro === 'TODAS' || (filtro === 'ACTIVAS') === ACTIVAS.includes(r.estado);
    const texto = busqueda.trim().toLowerCase();
    return enFiltro && (!texto || r.nombre.toLowerCase().includes(texto) || r.codigo.toLowerCase().includes(texto));
  });
  const activas = reservas.filter((r) => ACTIVAS.includes(r.estado));
  const personas = activas.reduce((total, r) => total + r.cantidadPersonas, 0);

  return (
    <section>
      <div className="page__head">
        <div>
          <h1>Reservas</h1>
          <p className="muted">Registra a quien llama o llega al local, y cambia o cancela reservas.</p>
        </div>
        <Button onClick={() => setVentana({ tipo: 'crear' })}>+ Nueva reserva</Button>
      </div>

      <AvisoDemo />

      <div className="chips chips--dias">
        {dias.map((d) => (
          <Chip key={d.iso} activo={fecha === d.iso} onClick={() => setFecha(d.iso)} className="chip--dia">
            <small>{d.semana}</small>
            <strong>{d.numero}</strong>
            <small>{d.mes}</small>
          </Chip>
        ))}
      </div>

      <div className="stats stats--tres">
        <div className="stat stat--indigo"><small>Reservas activas</small><strong>{activas.length}</strong></div>
        <div className="stat stat--verde"><small>Personas esperadas</small><strong>{personas}</strong></div>
        <div className="stat stat--rojo"><small>Canceladas o cerradas</small><strong>{reservas.length - activas.length}</strong></div>
      </div>

      <div className="barra-filtros">
        <div className="chips chips--filtros">
          <Chip activo={filtro === 'ACTIVAS'} onClick={() => setFiltro('ACTIVAS')}>Activas</Chip>
          <Chip activo={filtro === 'CERRADAS'} onClick={() => setFiltro('CERRADAS')}>Canceladas y cerradas</Chip>
          <Chip activo={filtro === 'TODAS'} onClick={() => setFiltro('TODAS')}>Todas</Chip>
        </div>
        <input className="buscador" type="search" placeholder="Buscar cliente o código…" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
      </div>

      <div className="card table-wrap">
        {cargando && <StateView tipo="cargando" mensaje="Cargando las reservas…" />}
        {!cargando && error && <StateView tipo="error" mensaje={error} onReintentar={() => cargar(fecha)} />}
        {!cargando && !error && reservas.length === 0 && (
          <StateView tipo="vacio" mensaje={`No hay reservas para el ${fechaLarga(fecha).toLowerCase()}.`} />
        )}
        {!cargando && !error && reservas.length > 0 && (
          <>
            <table className="table table--consola">
              <thead>
                <tr><th>Hora</th><th>Cliente</th><th>Personas</th><th>Mesa</th><th>Registró</th><th>Estado</th><th><span className="sr-only">Acciones</span></th></tr>
              </thead>
              <tbody>
                {filas.map((r) => (
                  <tr key={r.idReserva}>
                    <td className="celda-hora">{r.hora}</td>
                    <td className="celda-principal">
                      <strong>{r.nombre}</strong>
                      <small>{r.codigo} · {r.telefono}</small>
                      <small className="solo-movil">{r.cantidadPersonas} pers. · {r.mesa ? `Mesa ${r.mesa.numero}` : 'Sin mesa'}</small>
                    </td>
                    <td className="celda-dato">{r.cantidadPersonas} pers.</td>
                    <td className="celda-dato">{r.mesa ? `Mesa ${r.mesa.numero}` : '—'}</td>
                    <td className="celda-oculta">{r.registradoPor ?? 'Web'}</td>
                    <td className="celda-estado"><EstadoReservaPill estado={r.estado} /></td>
                    <td className="celda-acciones">
                      {sePuedeCambiar(r) && (
                        <>
                          <button type="button" className="accion" onClick={() => setVentana({ tipo: 'editar', reserva: r })}>Modificar</button>
                          <button type="button" className="accion accion--peligro" onClick={() => setVentana({ tipo: 'cancelar', reserva: r })}>Cancelar</button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filas.length === 0 && <p className="vacio">No hay reservas con ese filtro.</p>}
          </>
        )}
      </div>

      <Modal titulo={ventana?.tipo === 'editar' ? `Modificar ${ventana.reserva.codigo}` : 'Nueva reserva'} abierto={ventana?.tipo === 'crear' || ventana?.tipo === 'editar'} onCerrar={cerrarVentana}>
        {(ventana?.tipo === 'crear' || ventana?.tipo === 'editar') && (
          <FormReserva
            key={ventana.tipo === 'editar' ? ventana.reserva.idReserva : 'nueva'}
            reserva={ventana.tipo === 'editar' ? ventana.reserva : null}
            fechaInicial={fecha}
            onGuardada={alGuardar}
            onCancelar={cerrarVentana}
          />
        )}
      </Modal>

      <Modal titulo="Cancelar reserva" abierto={ventana?.tipo === 'cancelar'} onCerrar={cerrarVentana}>
        {ventana?.tipo === 'cancelar' && <ConfirmarCancelacion reserva={ventana.reserva} onCancelada={alGuardar} onVolver={cerrarVentana} />}
      </Modal>

      <Toast mensaje={aviso} onClose={cerrarAviso} />
    </section>
  );
}

interface FormProps {
  reserva: ReservaConsola | null; // nula al crear
  fechaInicial: string;
  onGuardada: (r: ReservaConsola, mensaje: string) => void;
  onCancelar: () => void;
}

// Crear: datos del cliente + fecha, hora y personas. Modificar: solo fecha, hora y personas.
function FormReserva({ reserva, fechaInicial, onGuardada, onCancelar }: FormProps) {
  const creando = reserva === null;
  const [cliente, setCliente] = useState({ nombre: '', telefono: '', correo: '' });
  const [fecha, setFecha] = useState(reserva?.fecha ?? fechaInicial);
  const [hora, setHora] = useState(reserva?.hora ?? '19:00');
  const [personas, setPersonas] = useState(reserva?.cantidadPersonas ?? 2);
  const [errores, setErrores] = useState<ErroresCliente & { fecha?: string }>({});
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    const encontrados: typeof errores = creando ? validarCliente(cliente) : {};
    if (!fecha) encontrados.fecha = 'Elige la fecha.';
    else if (fecha < hoyISO()) encontrados.fecha = 'La fecha no puede ser anterior a hoy.';
    setErrores(encontrados);
    setErrorGeneral(null);
    if (Object.keys(encontrados).length > 0) return;

    setEnviando(true);
    try {
      if (creando) {
        const nueva = await consola.crearReserva({
          nombre: cliente.nombre.trim(), telefono: cliente.telefono.trim(), correo: cliente.correo.trim(),
          fecha, hora, cantidadPersonas: personas,
        });
        onGuardada(nueva, `Reserva ${nueva.codigo} creada · Mesa ${nueva.mesa?.numero ?? '—'}`);
      } else {
        const cambiada = await consola.modificarReserva(reserva.idReserva, { fecha, hora, cantidadPersonas: personas });
        onGuardada(cambiada, `Reserva ${cambiada.codigo} modificada · Mesa ${cambiada.mesa?.numero ?? '—'}`);
      }
    } catch (err) {
      setErrorGeneral((err as Error).message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <form className="form" onSubmit={enviar} noValidate>
      {creando ? (
        <>
          <TextField etiqueta="Nombre del cliente" name="nombre" autoComplete="off" value={cliente.nombre} onChange={(e) => { setCliente({ ...cliente, nombre: e.target.value }); setErrores((p) => ({ ...p, nombre: undefined })); }} error={errores.nombre} maxLength={100} />
          <div className="form__row">
            <TextField etiqueta="Teléfono" name="telefono" type="tel" placeholder="809-555-0000" value={cliente.telefono} onChange={(e) => { setCliente({ ...cliente, telefono: e.target.value }); setErrores((p) => ({ ...p, telefono: undefined })); }} error={errores.telefono} maxLength={20} />
            <TextField etiqueta="Correo" name="correo" type="email" value={cliente.correo} onChange={(e) => { setCliente({ ...cliente, correo: e.target.value }); setErrores((p) => ({ ...p, correo: undefined })); }} error={errores.correo} maxLength={150} />
          </div>
        </>
      ) : (
        <div className="detalle__reserva">
          <small>Cliente</small>
          <strong>{reserva.nombre}</strong>
          <span>{reserva.telefono} · {reserva.correo}</span>
        </div>
      )}

      <div className="form__row form__row--tres">
        <TextField etiqueta="Fecha" name="fecha" type="date" min={hoyISO()} value={fecha} onChange={(e) => { setFecha(e.target.value); setErrores((p) => ({ ...p, fecha: undefined })); }} error={errores.fecha} />
        <SelectField etiqueta="Hora" name="hora" value={hora} onChange={(e) => setHora(e.target.value)} opciones={OPCIONES_HORA} />
        <SelectField etiqueta="Personas" name="personas" value={personas} onChange={(e) => setPersonas(Number(e.target.value))} opciones={PERSONAS} />
      </div>

      <p className="hint">La mesa se asigna automáticamente según el tamaño del grupo y el horario.</p>
      {errorGeneral && <p className="alert">{errorGeneral}</p>}

      <div className="modal__botones">
        <Button type="button" variante="fantasma" onClick={onCancelar} disabled={enviando}>Volver</Button>
        <Button type="submit" disabled={enviando}>{enviando ? 'Guardando…' : creando ? 'Crear reserva' : 'Guardar cambios'}</Button>
      </div>
    </form>
  );
}

interface CancelarProps {
  reserva: ReservaConsola;
  onCancelada: (r: ReservaConsola, mensaje: string) => void;
  onVolver: () => void;
}

function ConfirmarCancelacion({ reserva, onCancelada, onVolver }: CancelarProps) {
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cancelar = async () => {
    setEnviando(true);
    setError(null);
    try {
      const r = await consola.cancelarReserva(reserva.idReserva);
      onCancelada(r, `Reserva ${r.codigo} cancelada`);
    } catch (err) {
      setError((err as Error).message);
      setEnviando(false);
    }
  };

  return (
    <div className="form">
      <p className="muted">
        ¿Cancelar la reserva <strong>{reserva.codigo}</strong> de <strong>{reserva.nombre}</strong> para el{' '}
        {fechaLarga(reserva.fecha).toLowerCase()} a las {reserva.hora}? La mesa {reserva.mesa?.numero} quedará libre.
      </p>
      {error && <p className="alert">{error}</p>}
      <div className="modal__botones">
        <Button type="button" variante="secundario" onClick={onVolver} disabled={enviando}>No, mantenerla</Button>
        <Button type="button" variante="peligro" onClick={cancelar} disabled={enviando}>{enviando ? 'Cancelando…' : 'Sí, cancelar'}</Button>
      </div>
    </div>
  );
}
