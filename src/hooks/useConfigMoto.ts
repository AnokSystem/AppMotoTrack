import { useState, useEffect, useCallback } from 'react';

export interface CicloManutencao {
  id: string;
  nome: string;
  tipo: 'oleo' | 'pneu' | 'relacao' | 'pastilha' | 'corrente' | 'filtro_ar' | 'vela';
  emoji: string;
  intervaloKm: number;
  avisoAntecedenteKm: number;
  ativo: boolean;
}

export interface InfoMoto {
  modelo: string;
  placa: string;
  ano: string;
  dataLicenciamento: string;
}

const STORAGE_KEY_MOTO = 'mototrack_info_moto';
const STORAGE_KEY_CICLOS = 'mototrack_ciclos_manutencao';

const defaultCiclos: CicloManutencao[] = [
  { id: 'oleo', nome: 'Troca de Óleo', tipo: 'oleo', emoji: '🛢️', intervaloKm: 2000, avisoAntecedenteKm: 200, ativo: true },
  { id: 'relacao', nome: 'Kit Relação', tipo: 'relacao', emoji: '⚙️', intervaloKm: 15000, avisoAntecedenteKm: 1000, ativo: true },
  { id: 'pneu_traseiro', nome: 'Pneu Traseiro', tipo: 'pneu', emoji: '🔘', intervaloKm: 10000, avisoAntecedenteKm: 500, ativo: true },
  { id: 'pneu_dianteiro', nome: 'Pneu Dianteiro', tipo: 'pneu', emoji: '🔘', intervaloKm: 10000, avisoAntecedenteKm: 500, ativo: true },
  { id: 'pastilha', nome: 'Pastilha de Freio', tipo: 'pastilha', emoji: '🔧', intervaloKm: 10000, avisoAntecedenteKm: 500, ativo: true },
  { id: 'corrente', nome: 'Lubrificar Corrente', tipo: 'corrente', emoji: '🔗', intervaloKm: 1000, avisoAntecedenteKm: 100, ativo: true },
  { id: 'filtro_ar', nome: 'Filtro de Ar', tipo: 'filtro_ar', emoji: '💨', intervaloKm: 5000, avisoAntecedenteKm: 300, ativo: true },
  { id: 'vela', nome: 'Vela de Ignição', tipo: 'vela', emoji: '⚡', intervaloKm: 10000, avisoAntecedenteKm: 500, ativo: true },
];

const defaultInfoMoto: InfoMoto = {
  modelo: '',
  placa: '',
  ano: '',
  dataLicenciamento: '',
};

export function useConfigMoto() {
  const [infoMoto, setInfoMotoState] = useState<InfoMoto>(defaultInfoMoto);
  const [ciclos, setCiclosState] = useState<CicloManutencao[]>(defaultCiclos);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const storedMoto = localStorage.getItem(STORAGE_KEY_MOTO);
      if (storedMoto) setInfoMotoState(JSON.parse(storedMoto));

      const storedCiclos = localStorage.getItem(STORAGE_KEY_CICLOS);
      if (storedCiclos) setCiclosState(JSON.parse(storedCiclos));
    } catch {
      // use defaults
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem(STORAGE_KEY_MOTO, JSON.stringify(infoMoto));
    }
  }, [infoMoto, isLoading]);

  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem(STORAGE_KEY_CICLOS, JSON.stringify(ciclos));
    }
  }, [ciclos, isLoading]);

  const setInfoMoto = useCallback((info: InfoMoto) => {
    setInfoMotoState(info);
  }, []);

  const updateCiclo = useCallback((id: string, updates: Partial<CicloManutencao>) => {
    setCiclosState(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
  }, []);

  const toggleCicloAtivo = useCallback((id: string) => {
    setCiclosState(prev => prev.map(c => c.id === id ? { ...c, ativo: !c.ativo } : c));
  }, []);

  const getCicloByTipo = useCallback((tipo: string): CicloManutencao | undefined => {
    return ciclos.find(c => c.tipo === tipo);
  }, [ciclos]);

  const getIntervaloForItem = useCallback((itemId: string, tipo: string): { intervalo: number; aviso: number; ativo: boolean } => {
    // Try exact match by id first, then by tipo
    const ciclo = ciclos.find(c => c.id === itemId) || ciclos.find(c => c.tipo === tipo);
    if (ciclo) {
      return { intervalo: ciclo.intervaloKm, aviso: ciclo.avisoAntecedenteKm, ativo: ciclo.ativo };
    }
    return { intervalo: 3000, aviso: 200, ativo: true };
  }, [ciclos]);

  return {
    infoMoto,
    ciclos,
    isLoading,
    setInfoMoto,
    updateCiclo,
    toggleCicloAtivo,
    getCicloByTipo,
    getIntervaloForItem,
  };
}
