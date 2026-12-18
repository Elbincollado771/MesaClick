// Validaciones compartidas por los formularios, según el diccionario de datos.
// El backend las vuelve a validar.

export type DatosCliente = { nombre: string; telefono: string; correo: string };
export type ErroresCliente = Partial<Record<keyof DatosCliente, string>>;

export const esCorreo = (correo: string) => /^\S+@\S+\.\S+$/.test(correo);

// CLIENTES: nombre ≤ 100, teléfono de 7 a 20 caracteres y correo ≤ 150, todos obligatorios
export function validarCliente(d: DatosCliente): ErroresCliente {
  const e: ErroresCliente = {};
  if (!d.nombre.trim()) e.nombre = 'Escribe el nombre.';
  else if (d.nombre.length > 100) e.nombre = 'Máximo 100 caracteres.';
  if (!d.telefono.trim()) e.telefono = 'Escribe un teléfono de contacto.';
  else if (!/^[0-9+\-\s()]{7,20}$/.test(d.telefono)) e.telefono = 'Teléfono no válido (7 a 20 caracteres).';
  if (!d.correo.trim()) e.correo = 'Escribe el correo.';
  else if (d.correo.length > 150 || !esCorreo(d.correo)) e.correo = 'Correo no válido.';
  return e;
}
