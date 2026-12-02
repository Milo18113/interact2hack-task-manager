import { useState } from 'react';
import type { ReactNode } from 'react';
import { ConfigErrorScreen } from '../ui/layout/ConfigErrorScreen';
import { getAppServices } from './services';
import type { Services } from './services';
import { ServicesContext } from './servicesContext';

type Init = { services: Services; error: null } | { services: null; error: Error };

function init(provided: Services | undefined): Init {
  if (provided) return { services: provided, error: null };
  try {
    return { services: getAppServices(), error: null };
  } catch (error) {
    // Faltan variables o adapters: se muestra un mensaje claro en vez de una pantalla en blanco.
    return { services: null, error: error instanceof Error ? error : new Error(String(error)) };
  }
}

interface ServicesProviderProps {
  /** Los tests inyectan sus propios ports; en la app no se pasa. */
  services?: Services;
  children: ReactNode;
}

export function ServicesProvider({ services, children }: ServicesProviderProps) {
  const [state] = useState(() => init(services));
  if (state.error) return <ConfigErrorScreen message={state.error.message} />;
  return <ServicesContext.Provider value={state.services}>{children}</ServicesContext.Provider>;
}
