export interface BilanRubrique {
  code: string;
  intitule: string;
  brutMad: number;
  amortissementMad: number;
  netMad: number;
  netNMinus1Mad: number;
}

export interface BilanPassifRubrique {
  code: string;
  intitule: string;
  montantMad: number;
  montantNMinus1Mad: number;
}

export interface CpcRubrique {
  code: string;
  intitule: string;
  montantMad: number;
  montantNMinus1Mad: number;
}

export interface MoroccanFinancialStatements {
  exercice: string;
  holdingName: string;
  ice: string;
  devise: "MAD";
  actifImmobilise: BilanRubrique[];
  actifCirculant: BilanRubrique[];
  tresorerieActif: BilanRubrique[];
  totalActif: number;

  financementPermanent: BilanPassifRubrique[];
  passifCirculant: BilanPassifRubrique[];
  tresoreriePassif: BilanPassifRubrique[];
  totalPassif: number;

  produitsExploitation: CpcRubrique[];
  chargesExploitation: CpcRubrique[];
  resultatExploitation: number;
  produitsFinanciers: CpcRubrique[];
  chargesFinancieres: CpcRubrique[];
  resultatFinancier: number;
  resultatCourant: number;
  impotSocietesIS: number;
  resultatNetExercice: number;
}
