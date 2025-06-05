// Almacenamiento global de tokens usados
export const usedTokens = new Set<string>();

// Función para verificar si un token está usado
export const isTokenUsed = (token: string): boolean => {
  return usedTokens.has(token);
};

// Función para marcar un token como usado
export const markTokenAsUsed = (token: string): void => {
  usedTokens.add(token);
};

// Función para obtener todos los tokens usados
export const getUsedTokens = (): string[] => {
  return Array.from(usedTokens);
}; 