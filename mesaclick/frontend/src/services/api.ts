const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api';

export async function checkHealth(): Promise<{ ok: boolean; service: string; database: string }> {
  const response = await fetch(`${API_URL}/health`);
  if (!response.ok) {
    throw new Error('No se pudo conectar con el backend de MesaClick');
  }
  return response.json();
}
