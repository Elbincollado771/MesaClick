import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import { Chip } from '../components/Chip';
import { StateView } from '../components/StateView';
import { Stepper } from '../components/Stepper';
import { TextField } from '../components/TextField';
import { api } from '../services/api';
import type { Disponibilidad } from '../types/mesaclick';
import { fechaLarga, proximosDias } from '../utils';

type Datos = { nombre: string; telefono: string; correo: string };
type Errores = Partial<Record<keyof Datos, string>>;

const PASOS = ['Personas y día', 'Hora', 'Tus datos'];
const PERSONAS = [1, 2, 3, 4, 5, 6, 7, 8]; // la mesa más grande es de 8

// Validaciones según el diccionario de datos (CLIENTES). El backend las vuelve a validar.
function validar(d: Datos): Errores {
  const e: Errores = {};
  if (!d.nombre.trim()) e.nombre = 'Escribe tu nombre.';
  else if (d.nombre.length > 100) e.nombre = 'Máximo 100 caracteres.';
  if (!d.telefono.trim()) e.telefono = 'Escribe un teléfono de contacto.';
  else if (!/^[0-9+\-\s()]{7,20}$/.test(d.telefono)) e.telefono = 'Teléfono no válido (7 a 20 caracteres).';
  if (!d.correo.trim()) e.correo = 'Escribe tu correo.';
  else if (d.correo.length > 150 || !/^\S+@\S+\.\S+$/.test(d.correo)) e.correo = 'Correo no válido.';
  return e;
}

export function BookingPage() {
  const navigate = useNavigate();
  const dias = proximosDias(7);
  const [paso, setPaso] = useState(1);
  const [personas, setPersonas] = useState<number | null>(null);
  const [fecha, setFecha] = useState<string | null>(null);
  const [hora, setHora] = useState<string | null>(null);
  const [datos, setDatos] = useState<Datos>({ nombre: '', telefono: '', correo: '' });
  const [errores, setErrores] = useState<Errores>({});
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  // Horarios reales desde GET /api/reservations/availability
  const [disp, setDisp] = useState<Disponibilidad | null>(null);
  const [cargandoDisp, setCargandoDisp] = useState(false);
  const [errorDisp, setErrorDisp] = useState<string | null>(null);

  const cargarDisponibilidad = async () => {
    if (!fecha || !personas) return;
    setCargandoDisp(true);
    setErrorDisp(null);
    try {
      setDisp(await api.disponibilidad(fecha, personas));
    } catch (err) {
      setErrorDisp((err as Error).message);
    } finally {
      setCargandoDisp(false);
    }
  };

  useEffect(() => {
    if (paso === 2) cargarDisponibilidad();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paso, fecha, personas]);

  const horarios = disp ? [...new Set([...disp.horariosDisponibles, ...disp.horariosLlenos])].sort() : [];
  // El backend envía todos los horarios en horariosDisponibles y marca los ocupados (o ya pasados) en horariosLlenos
  const lleno = (h: string) => disp?.horariosLlenos.includes(h) ?? false;
  const hayLibres = horarios.some((h) => !lleno(h));
  const puedeSeguir = (paso === 1 && personas && fecha) || (paso === 2 && hora);

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    const encontrados = validar(datos);
    setErrores(encontrados);
    setErrorGeneral(null);
    if (Object.keys(encontrados).length > 0 || !personas || !fecha || !hora) return;

    // POST /api/reservations: guarda el cliente (CLIENTES) y la reserva (RESERVAS) con la mesa asignada
    setEnviando(true);
    try {
      const reserva = await api.crearReserva({
        nombre: datos.nombre.trim(),
        telefono: datos.telefono.trim(),
        correo: datos.correo.trim(),
        fecha,
        hora,
        cantidadPersonas: personas,
      });
      navigate(`/reserva/confirmacion?codigo=${reserva.codigo}`, { state: reserva });
    } catch (err) {
      setErrorGeneral((err as Error).message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="booking">
      <section className="hero">
        <span className="hero__etiqueta">Sin llamadas · sin descargar apps</span>
        <h1>Reserva tu mesa en menos de un minuto</h1>
        <p>Elige el día y la hora, y te asignamos la mesa ideal para tu grupo.</p>
      </section>

      <section className="card booking__card">
        <Stepper pasos={PASOS} actual={paso} />

        {paso === 1 && (
          <div className="paso" key="p1">
            <h2>¿Cuántas personas?</h2>
            <div className="chips chips--personas">
              {PERSONAS.map((n) => (
                <Chip key={n} activo={personas === n} onClick={() => { setPersonas(n); setHora(null); }}>{n}</Chip>
              ))}
            </div>

            <h2>¿Qué día?</h2>
            <div className="chips chips--dias">
              {dias.map((d) => (
                <Chip key={d.iso} activo={fecha === d.iso} onClick={() => { setFecha(d.iso); setHora(null); }} className="chip--dia">
                  <small>{d.semana}</small>
                  <strong>{d.numero}</strong>
                  <small>{d.mes}</small>
                </Chip>
              ))}
            </div>
          </div>
        )}

        {paso === 2 && (
          <div className="paso" key="p2">
            <h2>Elige la hora</h2>
            <p className="muted">Horarios para el {fecha && fechaLarga(fecha).toLowerCase()}. Los tachados ya no tienen mesa disponible.</p>
            {cargandoDisp && <StateView tipo="cargando" mensaje="Buscando horarios disponibles…" />}
            {errorDisp && <StateView tipo="error" mensaje={errorDisp} onReintentar={cargarDisponibilidad} />}
            {!cargandoDisp && !errorDisp && disp && !hayLibres && (
              <StateView tipo="vacio" mensaje="No quedan horarios disponibles para ese día. Prueba con otra fecha." />
            )}
            {!cargandoDisp && !errorDisp && disp && hayLibres && (
              <>
                {horarios.some((h) => h < '17:00') && (
                  <>
                    <p className="grupo-titulo">Almuerzo</p>
                    <div className="chips chips--horas">
                      {horarios.filter((h) => h < '17:00').map((h) => (
                        <Chip key={h} activo={hora === h} disabled={lleno(h)} onClick={() => setHora(h)}>{h}</Chip>
                      ))}
                    </div>
                  </>
                )}
                {horarios.some((h) => h >= '17:00') && (
                  <>
                    <p className="grupo-titulo">Cena</p>
                    <div className="chips chips--horas">
                      {horarios.filter((h) => h >= '17:00').map((h) => (
                        <Chip key={h} activo={hora === h} disabled={lleno(h)} onClick={() => setHora(h)}>{h}</Chip>
                      ))}
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        )}

        {paso === 3 && (
          <form id="form-datos" className="paso form" key="p3" onSubmit={enviar} noValidate>
            <h2>¿A nombre de quién?</h2>
            <TextField etiqueta="Nombre completo" name="nombre" autoComplete="name" value={datos.nombre} onChange={(e) => setDatos({ ...datos, nombre: e.target.value })} error={errores.nombre} maxLength={100} />
            <div className="form__row">
              <TextField etiqueta="Teléfono" name="telefono" type="tel" autoComplete="tel" placeholder="809-555-0000" value={datos.telefono} onChange={(e) => setDatos({ ...datos, telefono: e.target.value })} error={errores.telefono} maxLength={20} />
              <TextField etiqueta="Correo" name="correo" type="email" autoComplete="email" value={datos.correo} onChange={(e) => setDatos({ ...datos, correo: e.target.value })} error={errores.correo} maxLength={150} />
            </div>
            {errorGeneral && <p className="alert">{errorGeneral}</p>}
            <p className="hint">Guarda tu código de reserva: con él puedes consultarla o cancelarla.</p>
          </form>
        )}

        {/* Resumen de lo elegido + navegación entre pasos */}
        <div className="booking__pie">
          <div className="resumen-chips">
            {personas && <span>{personas} {personas === 1 ? 'persona' : 'personas'}</span>}
            {fecha && <span>{fechaLarga(fecha)}</span>}
            {hora && <span>{hora}</span>}
          </div>
          <div className="booking__botones">
            {paso > 1 && <Button variante="fantasma" onClick={() => { setPaso(paso - 1); setErrorGeneral(null); }} disabled={enviando}>Atrás</Button>}
            {paso < 3 ? (
              <Button disabled={!puedeSeguir} onClick={() => setPaso(paso + 1)}>Continuar</Button>
            ) : (
              <Button type="submit" form="form-datos" disabled={enviando}>{enviando ? 'Guardando…' : 'Confirmar reserva'}</Button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
