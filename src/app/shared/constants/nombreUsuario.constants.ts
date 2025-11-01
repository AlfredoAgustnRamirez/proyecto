export const getUsuarioActual = (): string => {
  return localStorage.getItem('nombre') || '';
};
