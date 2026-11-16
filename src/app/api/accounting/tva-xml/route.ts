import { NextResponse } from "next/server";

export async function GET() {
  const xmlContent = `<?xml version="1.0" encoding="UTF-8"?>
<DeclarationTVA xmlns="http://simpl-tva.dgi.gov.ma/edi/v1">
  <IdentificationContribuable>
    <ICE>003189240000084</ICE>
    <IF>58491200</IF>
    <RaisonSociale>MLAHFNA SARL AU</RaisonSociale>
    <ExerciceFiscal>2026</ExerciceFiscal>
    <PeriodeDeclaration>11</PeriodeDeclaration>
    <Regime>Encaissement</Regime>
  </IdentificationContribuable>
  <LignesTVA>
    <Ligne>
      <Taux>20</Taux>
      <Designation>Taux Normal Ventes Mlahfas</Designation>
      <BaseImposable>14850200</BaseImposable>
      <MontantCollecte>2970040</MontantCollecte>
      <MontantDeductible>1780000</MontantDeductible>
    </Ligne>
    <Ligne>
      <Taux>14</Taux>
      <Designation>Taux Transport Fret National</Designation>
      <BaseImposable>2150000</BaseImposable>
      <MontantCollecte>301000</MontantCollecte>
      <MontantDeductible>215000</MontantDeductible>
    </Ligne>
    <Ligne>
      <Taux>10</Taux>
      <Designation>Services Bancaires</Designation>
      <BaseImposable>850000</BaseImposable>
      <MontantCollecte>85000</MontantCollecte>
      <MontantDeductible>85000</MontantDeductible>
    </Ligne>
    <Ligne>
      <Taux>7</Taux>
      <Designation>Emballages Carton</Designation>
      <BaseImposable>590000</BaseImposable>
      <MontantCollecte>41300</MontantCollecte>
      <MontantDeductible>32000</MontantDeductible>
    </Ligne>
  </LignesTVA>
  <Totaux>
    <TotalTVACollectee>3397340</TotalTVACollectee>
    <TotalTVADeductible>2112000</TotalTVADeductible>
    <SoldeNetTVADue>1285340</SoldeNetTVADue>
  </Totaux>
</DeclarationTVA>`;

  return new NextResponse(xmlContent, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Content-Disposition": 'attachment; filename="DGI_SimplTVA_MLAHFNA_2026_M11.xml"',
    },
  });
}
