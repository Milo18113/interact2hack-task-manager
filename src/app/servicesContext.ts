import { createContext, useContext } from 'react';
import type { Services } from './services';

export const ServicesContext = createContext<Services | null>(null);

/** Los ports y el reloj de la app. Úsalo en hooks y páginas; nunca importes un adapter. */
export function useServices(): Services {
  const services = useContext(ServicesContext);
  if (services === null) throw new Error('useServices() debe usarse dentro de <ServicesProvider>.');
  return services;
}
