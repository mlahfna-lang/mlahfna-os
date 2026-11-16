import "dotenv/config";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, AccountType, BalanceSide } from "../src/generated/prisma/client";

const connectionString =
  process.env.DIRECT_URL ||
  process.env.DATABASE_URL ||
  "postgresql://mlahfna:mlahfna_secret@localhost:5432/mlahfna_db?schema=public";

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

export const CgncSeedItemSchema = z.object({
  code: z.string().regex(/^[1-8][0-9]{0,4}$/),
  name: z.string().min(2),
  nameAr: z.string().optional(),
  classNumber: z.number().int().min(1).max(8),
  type: z.nativeEnum(AccountType),
  normalBalance: z.nativeEnum(BalanceSide),
  isSummary: z.boolean().optional(),
});
export type CgncSeedItem = z.infer<typeof CgncSeedItemSchema>;

const MOROCCAN_CGNC_ACCOUNTS: CgncSeedItem[] = [
  // ============================================================================
  // CLASSE 1 : COMPTES DE FINANCEMENT PERMANENT
  // ============================================================================
  { code: "1", name: "Comptes de financement permanent", nameAr: "حسابات التمويل الدائم", classNumber: 1, type: AccountType.EQUITY_LIABILITY, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "11", name: "Capitaux propres", nameAr: "الرساميل الخاصة", classNumber: 1, type: AccountType.EQUITY_LIABILITY, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "111", name: "Capital social ou personnel", classNumber: 1, type: AccountType.EQUITY_LIABILITY, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "1111", name: "Capital social", nameAr: "رأس المال الاجتماعي", classNumber: 1, type: AccountType.EQUITY_LIABILITY, normalBalance: BalanceSide.CREDIT },
  { code: "1117", name: "Capital personnel", classNumber: 1, type: AccountType.EQUITY_LIABILITY, normalBalance: BalanceSide.CREDIT },
  { code: "112", name: "Primes d'émission, de fusion et d'apport", classNumber: 1, type: AccountType.EQUITY_LIABILITY, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "1121", name: "Primes d'émission", classNumber: 1, type: AccountType.EQUITY_LIABILITY, normalBalance: BalanceSide.CREDIT },
  { code: "114", name: "Réserve légale", classNumber: 1, type: AccountType.EQUITY_LIABILITY, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "1140", name: "Réserve légale", nameAr: "الاحتياطي القانوني", classNumber: 1, type: AccountType.EQUITY_LIABILITY, normalBalance: BalanceSide.CREDIT },
  { code: "115", name: "Autres réserves", classNumber: 1, type: AccountType.EQUITY_LIABILITY, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "1151", name: "Réserves statutaires ou contractuelles", classNumber: 1, type: AccountType.EQUITY_LIABILITY, normalBalance: BalanceSide.CREDIT },
  { code: "1152", name: "Réserves facultatives", classNumber: 1, type: AccountType.EQUITY_LIABILITY, normalBalance: BalanceSide.CREDIT },
  { code: "116", name: "Report à nouveau", classNumber: 1, type: AccountType.EQUITY_LIABILITY, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "1161", name: "Report à nouveau (solde créditeur)", classNumber: 1, type: AccountType.EQUITY_LIABILITY, normalBalance: BalanceSide.CREDIT },
  { code: "1169", name: "Report à nouveau (solde débiteur)", classNumber: 1, type: AccountType.EQUITY_LIABILITY, normalBalance: BalanceSide.DEBIT },
  { code: "119", name: "Résultat net de l'exercice", classNumber: 1, type: AccountType.EQUITY_LIABILITY, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "1191", name: "Résultat net de l'exercice (créditeur)", classNumber: 1, type: AccountType.EQUITY_LIABILITY, normalBalance: BalanceSide.CREDIT },
  { code: "1199", name: "Résultat net de l'exercice (débiteur)", classNumber: 1, type: AccountType.EQUITY_LIABILITY, normalBalance: BalanceSide.DEBIT },
  { code: "13", name: "Capitaux propres assimilés", classNumber: 1, type: AccountType.EQUITY_LIABILITY, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "131", name: "Subventions d'investissement", classNumber: 1, type: AccountType.EQUITY_LIABILITY, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "1311", name: "Subventions d'investissement reçues", classNumber: 1, type: AccountType.EQUITY_LIABILITY, normalBalance: BalanceSide.CREDIT },
  { code: "14", name: "Dettes de financement", nameAr: "ديون التمويل", classNumber: 1, type: AccountType.EQUITY_LIABILITY, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "141", name: "Emprunts obligataires", classNumber: 1, type: AccountType.EQUITY_LIABILITY, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "148", name: "Autres dettes de financement", classNumber: 1, type: AccountType.EQUITY_LIABILITY, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "1481", name: "Emprunts auprès des établissements de crédit", classNumber: 1, type: AccountType.EQUITY_LIABILITY, normalBalance: BalanceSide.CREDIT },
  { code: "15", name: "Provisions durables pour risques et charges", classNumber: 1, type: AccountType.EQUITY_LIABILITY, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "151", name: "Provisions pour risques", classNumber: 1, type: AccountType.EQUITY_LIABILITY, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "1511", name: "Provisions pour litiges", classNumber: 1, type: AccountType.EQUITY_LIABILITY, normalBalance: BalanceSide.CREDIT },
  { code: "155", name: "Provisions pour charges", classNumber: 1, type: AccountType.EQUITY_LIABILITY, normalBalance: BalanceSide.CREDIT, isSummary: true },

  // ============================================================================
  // CLASSE 2 : COMPTES D'ACTIF IMMOBILISÉ
  // ============================================================================
  { code: "2", name: "Comptes d'actif immobilisé", nameAr: "حسابات الأصول الثابتة", classNumber: 2, type: AccountType.FIXED_ASSET, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "21", name: "Immobilisation en non-valeurs", classNumber: 2, type: AccountType.FIXED_ASSET, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "211", name: "Frais préliminaires", classNumber: 2, type: AccountType.FIXED_ASSET, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "2111", name: "Frais de constitution", classNumber: 2, type: AccountType.FIXED_ASSET, normalBalance: BalanceSide.DEBIT },
  { code: "212", name: "Charges à répartir sur plusieurs exercices", classNumber: 2, type: AccountType.FIXED_ASSET, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "22", name: "Immobilisations incorporelles", classNumber: 2, type: AccountType.FIXED_ASSET, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "222", name: "Brevets, marques, droits et valeurs similaires", classNumber: 2, type: AccountType.FIXED_ASSET, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "2220", name: "Brevets, marques, droits et valeurs similaires", classNumber: 2, type: AccountType.FIXED_ASSET, normalBalance: BalanceSide.DEBIT },
  { code: "223", name: "Fonds commercial", classNumber: 2, type: AccountType.FIXED_ASSET, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "2230", name: "Fonds commercial", classNumber: 2, type: AccountType.FIXED_ASSET, normalBalance: BalanceSide.DEBIT },
  { code: "23", name: "Immobilisations corporelles", nameAr: "التثبيتات العينية", classNumber: 2, type: AccountType.FIXED_ASSET, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "231", name: "Terrains", classNumber: 2, type: AccountType.FIXED_ASSET, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "2311", name: "Terrains nus", classNumber: 2, type: AccountType.FIXED_ASSET, normalBalance: BalanceSide.DEBIT },
  { code: "232", name: "Constructions", classNumber: 2, type: AccountType.FIXED_ASSET, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "2321", name: "Bâtiments", classNumber: 2, type: AccountType.FIXED_ASSET, normalBalance: BalanceSide.DEBIT },
  { code: "233", name: "Installations techniques, matériel et outillage", classNumber: 2, type: AccountType.FIXED_ASSET, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "2332", name: "Matériel et outillage", classNumber: 2, type: AccountType.FIXED_ASSET, normalBalance: BalanceSide.DEBIT },
  { code: "234", name: "Matériel de transport", classNumber: 2, type: AccountType.FIXED_ASSET, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "2340", name: "Matériel de transport", classNumber: 2, type: AccountType.FIXED_ASSET, normalBalance: BalanceSide.DEBIT },
  { code: "235", name: "Mobilier, matériel de bureau et aménagements divers", classNumber: 2, type: AccountType.FIXED_ASSET, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "2351", name: "Mobilier de bureau", classNumber: 2, type: AccountType.FIXED_ASSET, normalBalance: BalanceSide.DEBIT },
  { code: "2352", name: "Matériel de bureau", classNumber: 2, type: AccountType.FIXED_ASSET, normalBalance: BalanceSide.DEBIT },
  { code: "2355", name: "Matériel informatique", classNumber: 2, type: AccountType.FIXED_ASSET, normalBalance: BalanceSide.DEBIT },
  { code: "24", name: "Immobilisations financières", classNumber: 2, type: AccountType.FIXED_ASSET, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "241", name: "Prêts immobilisés", classNumber: 2, type: AccountType.FIXED_ASSET, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "248", name: "Autres créances financières", classNumber: 2, type: AccountType.FIXED_ASSET, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "25", name: "Titres de participation", classNumber: 2, type: AccountType.FIXED_ASSET, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "251", name: "Titres de participation", classNumber: 2, type: AccountType.FIXED_ASSET, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "2510", name: "Titres de participation", classNumber: 2, type: AccountType.FIXED_ASSET, normalBalance: BalanceSide.DEBIT },
  { code: "28", name: "Amortissements des immobilisations", classNumber: 2, type: AccountType.FIXED_ASSET, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "283", name: "Amortissements des immobilisations corporelles", classNumber: 2, type: AccountType.FIXED_ASSET, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "2832", name: "Amortissements des constructions", classNumber: 2, type: AccountType.FIXED_ASSET, normalBalance: BalanceSide.CREDIT },
  { code: "2833", name: "Amortissements des installations techniques, matériel et outillage", classNumber: 2, type: AccountType.FIXED_ASSET, normalBalance: BalanceSide.CREDIT },
  { code: "2834", name: "Amortissements du matériel de transport", classNumber: 2, type: AccountType.FIXED_ASSET, normalBalance: BalanceSide.CREDIT },
  { code: "2835", name: "Amortissements du mobilier, matériel de bureau et aménagements divers", classNumber: 2, type: AccountType.FIXED_ASSET, normalBalance: BalanceSide.CREDIT },

  // ============================================================================
  // CLASSE 3 : COMPTES D'ACTIF CIRCULANT (HORS TRÉSORERIE)
  // ============================================================================
  { code: "3", name: "Comptes d'actif circulant (hors trésorerie)", nameAr: "حسابات الأصول المتداولة", classNumber: 3, type: AccountType.INVENTORY, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "31", name: "Stocks", nameAr: "المخزونات", classNumber: 3, type: AccountType.INVENTORY, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "311", name: "Marchandises", classNumber: 3, type: AccountType.INVENTORY, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "3111", name: "Marchandises (groupe A)", classNumber: 3, type: AccountType.INVENTORY, normalBalance: BalanceSide.DEBIT },
  { code: "312", name: "Matières et fournitures consommables", classNumber: 3, type: AccountType.INVENTORY, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "3121", name: "Matières premières", classNumber: 3, type: AccountType.INVENTORY, normalBalance: BalanceSide.DEBIT },
  { code: "315", name: "Produits finis", classNumber: 3, type: AccountType.INVENTORY, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "3151", name: "Produits finis (groupe A)", classNumber: 3, type: AccountType.INVENTORY, normalBalance: BalanceSide.DEBIT },
  { code: "34", name: "Créances de l'actif circulant", nameAr: "مدينو الأصول المتداولة", classNumber: 3, type: AccountType.THIRD_PARTY, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "341", name: "Fournisseurs débiteurs, avances et acomptes", classNumber: 3, type: AccountType.THIRD_PARTY, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "3411", name: "Fournisseurs - avances et acomptes versés sur commandes d'exploitation", classNumber: 3, type: AccountType.THIRD_PARTY, normalBalance: BalanceSide.DEBIT },
  { code: "342", name: "Clients et comptes rattachés", classNumber: 3, type: AccountType.THIRD_PARTY, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "3421", name: "Clients", nameAr: "الزبناء", classNumber: 3, type: AccountType.THIRD_PARTY, normalBalance: BalanceSide.DEBIT },
  { code: "3424", name: "Clients douteux ou litigieux", classNumber: 3, type: AccountType.THIRD_PARTY, normalBalance: BalanceSide.DEBIT },
  { code: "3425", name: "Clients - effets à recevoir", classNumber: 3, type: AccountType.THIRD_PARTY, normalBalance: BalanceSide.DEBIT },
  { code: "343", name: "Personnel - débiteur", classNumber: 3, type: AccountType.THIRD_PARTY, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "3431", name: "Avances et acomptes au personnel", classNumber: 3, type: AccountType.THIRD_PARTY, normalBalance: BalanceSide.DEBIT },
  { code: "345", name: "État - débiteur", classNumber: 3, type: AccountType.THIRD_PARTY, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "3453", name: "Acomptes sur impôts sur les résultats", classNumber: 3, type: AccountType.THIRD_PARTY, normalBalance: BalanceSide.DEBIT },
  { code: "3455", name: "État - TVA récupérable", nameAr: "الدولة - الضريبة على القيمة المضافة القابلة للاسترجاع", classNumber: 3, type: AccountType.THIRD_PARTY, normalBalance: BalanceSide.DEBIT },
  { code: "3456", name: "État - crédit de TVA (suivant déclarations)", classNumber: 3, type: AccountType.THIRD_PARTY, normalBalance: BalanceSide.DEBIT },
  { code: "346", name: "Comptes d'associés - débiteurs", classNumber: 3, type: AccountType.THIRD_PARTY, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "348", name: "Autres débiteurs", classNumber: 3, type: AccountType.THIRD_PARTY, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "349", name: "Comptes de régularisation - actif", classNumber: 3, type: AccountType.THIRD_PARTY, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "3491", name: "Charges constatées d'avance", classNumber: 3, type: AccountType.THIRD_PARTY, normalBalance: BalanceSide.DEBIT },

  // ============================================================================
  // CLASSE 4 : COMPTES DE PASSIF CIRCULANT (HORS TRÉSORERIE)
  // ============================================================================
  { code: "4", name: "Comptes de passif circulant (hors trésorerie)", nameAr: "حسابات الخصوم المتداولة", classNumber: 4, type: AccountType.THIRD_PARTY, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "44", name: "Dettes du passif circulant", classNumber: 4, type: AccountType.THIRD_PARTY, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "441", name: "Fournisseurs et comptes rattachés", classNumber: 4, type: AccountType.THIRD_PARTY, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "4411", name: "Fournisseurs", nameAr: "الموردون", classNumber: 4, type: AccountType.THIRD_PARTY, normalBalance: BalanceSide.CREDIT },
  { code: "4415", name: "Fournisseurs - effets à payer", classNumber: 4, type: AccountType.THIRD_PARTY, normalBalance: BalanceSide.CREDIT },
  { code: "4417", name: "Fournisseurs - factures non parvenues", classNumber: 4, type: AccountType.THIRD_PARTY, normalBalance: BalanceSide.CREDIT },
  { code: "442", name: "Clients créditeurs, avances et acomptes", classNumber: 4, type: AccountType.THIRD_PARTY, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "4421", name: "Clients - avances et acomptes reçus sur commandes en cours", classNumber: 4, type: AccountType.THIRD_PARTY, normalBalance: BalanceSide.CREDIT },
  { code: "443", name: "Personnel - créditeur", classNumber: 4, type: AccountType.THIRD_PARTY, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "4432", name: "Rémunérations dues au personnel", nameAr: "الأجور المستحقة للمستخدمين", classNumber: 4, type: AccountType.THIRD_PARTY, normalBalance: BalanceSide.CREDIT },
  { code: "444", name: "Organismes sociaux", classNumber: 4, type: AccountType.THIRD_PARTY, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "4441", name: "Caisse Nationale de Sécurité Sociale (CNSS)", nameAr: "الصندوق الوطني للضمان الاجتماعي", classNumber: 4, type: AccountType.THIRD_PARTY, normalBalance: BalanceSide.CREDIT },
  { code: "4443", name: "Caisses de retraite", classNumber: 4, type: AccountType.THIRD_PARTY, normalBalance: BalanceSide.CREDIT },
  { code: "4445", name: "Mutuelles", classNumber: 4, type: AccountType.THIRD_PARTY, normalBalance: BalanceSide.CREDIT },
  { code: "445", name: "État - créditeur", classNumber: 4, type: AccountType.THIRD_PARTY, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "4452", name: "État, impôts, taxes et assimilés", classNumber: 4, type: AccountType.THIRD_PARTY, normalBalance: BalanceSide.CREDIT },
  { code: "4453", name: "État, impôts sur les résultats", classNumber: 4, type: AccountType.THIRD_PARTY, normalBalance: BalanceSide.CREDIT },
  { code: "4455", name: "État, TVA facturée", nameAr: "الدولة - الضريبة على القيمة المضافة المفوترة", classNumber: 4, type: AccountType.THIRD_PARTY, normalBalance: BalanceSide.CREDIT },
  { code: "4456", name: "État, TVA due (suivant déclarations)", classNumber: 4, type: AccountType.THIRD_PARTY, normalBalance: BalanceSide.CREDIT },
  { code: "4457", name: "État, impôts et taxes à payer", classNumber: 4, type: AccountType.THIRD_PARTY, normalBalance: BalanceSide.CREDIT },
  { code: "446", name: "Comptes d'associés - créditeurs", classNumber: 4, type: AccountType.THIRD_PARTY, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "4463", name: "Comptes courants des associés créditeurs", classNumber: 4, type: AccountType.THIRD_PARTY, normalBalance: BalanceSide.CREDIT },
  { code: "448", name: "Autres créanciers", classNumber: 4, type: AccountType.THIRD_PARTY, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "449", name: "Comptes de régularisation - passif", classNumber: 4, type: AccountType.THIRD_PARTY, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "4491", name: "Produits constatés d'avance", classNumber: 4, type: AccountType.THIRD_PARTY, normalBalance: BalanceSide.CREDIT },

  // ============================================================================
  // CLASSE 5 : COMPTES DE TRÉSORERIE
  // ============================================================================
  { code: "5", name: "Comptes de trésorerie", nameAr: "حسابات الخزينة", classNumber: 5, type: AccountType.TREASURY, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "51", name: "Trésorerie - Actif", classNumber: 5, type: AccountType.TREASURY, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "511", name: "Chèques et valeurs à encaisser", classNumber: 5, type: AccountType.TREASURY, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "5111", name: "Chèques à encaisser ou à l'encaissement", classNumber: 5, type: AccountType.TREASURY, normalBalance: BalanceSide.DEBIT },
  { code: "514", name: "Banques, Trésorerie Générale et Chèques Postaux débiteurs", classNumber: 5, type: AccountType.TREASURY, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "5141", name: "Banques (solde débiteur)", nameAr: "البنوك (رصيد مدين)", classNumber: 5, type: AccountType.TREASURY, normalBalance: BalanceSide.DEBIT },
  { code: "5146", name: "Chèques postaux", classNumber: 5, type: AccountType.TREASURY, normalBalance: BalanceSide.DEBIT },
  { code: "516", name: "Caisses, régies d'avances et accréditifs", classNumber: 5, type: AccountType.TREASURY, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "5161", name: "Caisses", nameAr: "الصندوق", classNumber: 5, type: AccountType.TREASURY, normalBalance: BalanceSide.DEBIT },
  { code: "55", name: "Trésorerie - Passif", classNumber: 5, type: AccountType.TREASURY, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "552", name: "Crédits d'escompte", classNumber: 5, type: AccountType.TREASURY, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "553", name: "Crédits de trésorerie", classNumber: 5, type: AccountType.TREASURY, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "554", name: "Banques (solde créditeur)", classNumber: 5, type: AccountType.TREASURY, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "5541", name: "Banques (solde créditeur)", nameAr: "البنوك (رصيد دائن)", classNumber: 5, type: AccountType.TREASURY, normalBalance: BalanceSide.CREDIT },

  // ============================================================================
  // CLASSE 6 : COMPTES DE CHARGES
  // ============================================================================
  { code: "6", name: "Comptes de charges", nameAr: "حسابات التكاليف", classNumber: 6, type: AccountType.EXPENSE, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "61", name: "Charges d'exploitation", classNumber: 6, type: AccountType.EXPENSE, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "611", name: "Achats revendus de marchandises", classNumber: 6, type: AccountType.EXPENSE, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "6111", name: "Achats de marchandises \"groupe A\"", nameAr: "مشتريات البضائع", classNumber: 6, type: AccountType.EXPENSE, normalBalance: BalanceSide.DEBIT },
  { code: "6114", name: "Variation de stocks de marchandises", classNumber: 6, type: AccountType.EXPENSE, normalBalance: BalanceSide.DEBIT },
  { code: "612", name: "Achats consommés de matières et fournitures", classNumber: 6, type: AccountType.EXPENSE, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "6121", name: "Achats de matières premières", classNumber: 6, type: AccountType.EXPENSE, normalBalance: BalanceSide.DEBIT },
  { code: "6122", name: "Achats de matières et fournitures consommables", classNumber: 6, type: AccountType.EXPENSE, normalBalance: BalanceSide.DEBIT },
  { code: "6125", name: "Achats non stockés de matières et fournitures", classNumber: 6, type: AccountType.EXPENSE, normalBalance: BalanceSide.DEBIT },
  { code: "613", name: "Autres charges externes", classNumber: 6, type: AccountType.EXPENSE, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "6131", name: "Locations et charges locatives", classNumber: 6, type: AccountType.EXPENSE, normalBalance: BalanceSide.DEBIT },
  { code: "6133", name: "Entretien et réparations", classNumber: 6, type: AccountType.EXPENSE, normalBalance: BalanceSide.DEBIT },
  { code: "6134", name: "Primes d'assurances", classNumber: 6, type: AccountType.EXPENSE, normalBalance: BalanceSide.DEBIT },
  { code: "6136", name: "Rémunérations d'intermédiaires et honoraires", classNumber: 6, type: AccountType.EXPENSE, normalBalance: BalanceSide.DEBIT },
  { code: "614", name: "Autres charges externes (suite)", classNumber: 6, type: AccountType.EXPENSE, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "6142", name: "Transports", classNumber: 6, type: AccountType.EXPENSE, normalBalance: BalanceSide.DEBIT },
  { code: "6143", name: "Déplacements, missions et réceptions", classNumber: 6, type: AccountType.EXPENSE, normalBalance: BalanceSide.DEBIT },
  { code: "6144", name: "Publicité, publications et relations publiques", classNumber: 6, type: AccountType.EXPENSE, normalBalance: BalanceSide.DEBIT },
  { code: "6145", name: "Frais postaux et frais de télécommunications", classNumber: 6, type: AccountType.EXPENSE, normalBalance: BalanceSide.DEBIT },
  { code: "6147", name: "Services bancaires", nameAr: "الخدمات البنكية", classNumber: 6, type: AccountType.EXPENSE, normalBalance: BalanceSide.DEBIT },
  { code: "616", name: "Impôts et taxes", classNumber: 6, type: AccountType.EXPENSE, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "6161", name: "Impôts et taxes directs", classNumber: 6, type: AccountType.EXPENSE, normalBalance: BalanceSide.DEBIT },
  { code: "6167", name: "Impôts, taxes et droits assimilés", classNumber: 6, type: AccountType.EXPENSE, normalBalance: BalanceSide.DEBIT },
  { code: "617", name: "Charges de personnel", nameAr: "تكاليف المستخدمين", classNumber: 6, type: AccountType.EXPENSE, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "6171", name: "Rémunérations du personnel", classNumber: 6, type: AccountType.EXPENSE, normalBalance: BalanceSide.DEBIT },
  { code: "6174", name: "Charges sociales", classNumber: 6, type: AccountType.EXPENSE, normalBalance: BalanceSide.DEBIT },
  { code: "619", name: "Dotations d'exploitation", classNumber: 6, type: AccountType.EXPENSE, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "6193", name: "Dotations d'exploitation aux amortissements des immobilisations corporelles", classNumber: 6, type: AccountType.EXPENSE, normalBalance: BalanceSide.DEBIT },
  { code: "63", name: "Charges financières", classNumber: 6, type: AccountType.EXPENSE, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "631", name: "Charges d'intérêts", classNumber: 6, type: AccountType.EXPENSE, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "6311", name: "Intérêts des emprunts et dettes", classNumber: 6, type: AccountType.EXPENSE, normalBalance: BalanceSide.DEBIT },
  { code: "633", name: "Pertes de change", classNumber: 6, type: AccountType.EXPENSE, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "6331", name: "Pertes de change propres à l'exercice", classNumber: 6, type: AccountType.EXPENSE, normalBalance: BalanceSide.DEBIT },
  { code: "65", name: "Charges non courantes", classNumber: 6, type: AccountType.EXPENSE, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "651", name: "Valeurs nettes d'amortissements des immobilisations cédées", classNumber: 6, type: AccountType.EXPENSE, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "658", name: "Autres charges non courantes", classNumber: 6, type: AccountType.EXPENSE, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "67", name: "Impôts sur les résultats", classNumber: 6, type: AccountType.EXPENSE, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "670", name: "Impôts sur les résultats", classNumber: 6, type: AccountType.EXPENSE, normalBalance: BalanceSide.DEBIT, isSummary: true },
  { code: "6701", name: "Impôts sur les bénéfices", nameAr: "الضرائب على الأرباح", classNumber: 6, type: AccountType.EXPENSE, normalBalance: BalanceSide.DEBIT },
  { code: "6705", name: "Imposition minimale annuelle des sociétés", classNumber: 6, type: AccountType.EXPENSE, normalBalance: BalanceSide.DEBIT },

  // ============================================================================
  // CLASSE 7 : COMPTES DE PRODUITS
  // ============================================================================
  { code: "7", name: "Comptes de produits", nameAr: "حسابات العائدات", classNumber: 7, type: AccountType.REVENUE, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "71", name: "Produits d'exploitation", classNumber: 7, type: AccountType.REVENUE, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "711", name: "Ventes de marchandises", classNumber: 7, type: AccountType.REVENUE, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "7111", name: "Ventes de marchandises au Maroc", nameAr: "مبيعات البضائع بالمغرب", classNumber: 7, type: AccountType.REVENUE, normalBalance: BalanceSide.CREDIT },
  { code: "7113", name: "Ventes de marchandises à l'étranger", classNumber: 7, type: AccountType.REVENUE, normalBalance: BalanceSide.CREDIT },
  { code: "712", name: "Ventes de biens et services produits", classNumber: 7, type: AccountType.REVENUE, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "7121", name: "Ventes de biens produits au Maroc", classNumber: 7, type: AccountType.REVENUE, normalBalance: BalanceSide.CREDIT },
  { code: "7124", name: "Ventes de services produits au Maroc", nameAr: "مبيعات الخدمات المنتجة بالمغرب", classNumber: 7, type: AccountType.REVENUE, normalBalance: BalanceSide.CREDIT },
  { code: "7125", name: "Ventes de services produits à l'étranger", classNumber: 7, type: AccountType.REVENUE, normalBalance: BalanceSide.CREDIT },
  { code: "713", name: "Variation des stocks de produits", classNumber: 7, type: AccountType.REVENUE, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "714", name: "Immobilisations produites par l'entreprise pour elle-même", classNumber: 7, type: AccountType.REVENUE, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "716", name: "Subventions d'exploitation", classNumber: 7, type: AccountType.REVENUE, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "718", name: "Autres produits d'exploitation", classNumber: 7, type: AccountType.REVENUE, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "719", name: "Reprises d'exploitation, transferts de charges", classNumber: 7, type: AccountType.REVENUE, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "73", name: "Produits financiers", classNumber: 7, type: AccountType.REVENUE, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "732", name: "Produits des titres de participation et des autres titres immobilisés", classNumber: 7, type: AccountType.REVENUE, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "733", name: "Gains de change", classNumber: 7, type: AccountType.REVENUE, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "7331", name: "Gains de change propres à l'exercice", classNumber: 7, type: AccountType.REVENUE, normalBalance: BalanceSide.CREDIT },
  { code: "738", name: "Intérêts et autres produits financiers", classNumber: 7, type: AccountType.REVENUE, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "75", name: "Produits non courants", classNumber: 7, type: AccountType.REVENUE, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "751", name: "Produits des cessions d'immobilisations", classNumber: 7, type: AccountType.REVENUE, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "758", name: "Autres produits non courants", classNumber: 7, type: AccountType.REVENUE, normalBalance: BalanceSide.CREDIT, isSummary: true },

  // ============================================================================
  // CLASSE 8 : COMPTES DE RÉSULTATS
  // ============================================================================
  { code: "8", name: "Comptes de résultats", nameAr: "حسابات النتائج", classNumber: 8, type: AccountType.RESULT_SPECIAL, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "81", name: "Résultat d'exploitation", classNumber: 8, type: AccountType.RESULT_SPECIAL, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "810", name: "Résultat d'exploitation", classNumber: 8, type: AccountType.RESULT_SPECIAL, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "8100", name: "Résultat d'exploitation", classNumber: 8, type: AccountType.RESULT_SPECIAL, normalBalance: BalanceSide.CREDIT },
  { code: "83", name: "Résultat financier", classNumber: 8, type: AccountType.RESULT_SPECIAL, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "830", name: "Résultat financier", classNumber: 8, type: AccountType.RESULT_SPECIAL, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "8300", name: "Résultat financier", classNumber: 8, type: AccountType.RESULT_SPECIAL, normalBalance: BalanceSide.CREDIT },
  { code: "84", name: "Résultat courant", classNumber: 8, type: AccountType.RESULT_SPECIAL, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "840", name: "Résultat courant", classNumber: 8, type: AccountType.RESULT_SPECIAL, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "8400", name: "Résultat courant", classNumber: 8, type: AccountType.RESULT_SPECIAL, normalBalance: BalanceSide.CREDIT },
  { code: "85", name: "Résultat non courant", classNumber: 8, type: AccountType.RESULT_SPECIAL, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "850", name: "Résultat non courant", classNumber: 8, type: AccountType.RESULT_SPECIAL, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "8500", name: "Résultat non courant", classNumber: 8, type: AccountType.RESULT_SPECIAL, normalBalance: BalanceSide.CREDIT },
  { code: "86", name: "Résultat avant impôts", classNumber: 8, type: AccountType.RESULT_SPECIAL, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "860", name: "Résultat avant impôts", classNumber: 8, type: AccountType.RESULT_SPECIAL, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "8600", name: "Résultat avant impôts", classNumber: 8, type: AccountType.RESULT_SPECIAL, normalBalance: BalanceSide.CREDIT },
  { code: "88", name: "Résultat après impôts", classNumber: 8, type: AccountType.RESULT_SPECIAL, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "880", name: "Résultat après impôts", classNumber: 8, type: AccountType.RESULT_SPECIAL, normalBalance: BalanceSide.CREDIT, isSummary: true },
  { code: "8800", name: "Résultat net de l'exercice", nameAr: "النتيجة الصافية للسنة المالية", classNumber: 8, type: AccountType.RESULT_SPECIAL, normalBalance: BalanceSide.CREDIT },
];

const CORE_PERMISSIONS = [
  { code: "system:admin", name: "Administration Système Complète", module: "SYSTEM", action: "MANAGE" },
  { code: "companies:read", name: "Consulter les sociétés", module: "COMPANIES", action: "READ" },
  { code: "companies:write", name: "Créer et modifier les sociétés", module: "COMPANIES", action: "UPDATE" },
  { code: "companies:delete", name: "Supprimer les sociétés", module: "COMPANIES", action: "DELETE" },
  { code: "users:read", name: "Consulter les utilisateurs", module: "USERS", action: "READ" },
  { code: "users:write", name: "Créer et modifier les utilisateurs", module: "USERS", action: "UPDATE" },
  { code: "users:delete", name: "Supprimer les utilisateurs", module: "USERS", action: "DELETE" },
  { code: "roles:read", name: "Consulter les rôles et permissions", module: "ROLES", action: "READ" },
  { code: "roles:write", name: "Gérer les rôles et permissions", module: "ROLES", action: "MANAGE" },
  { code: "accounting:read", name: "Consulter le Plan Comptable (CGNC) et écritures", module: "ACCOUNTING", action: "READ" },
  { code: "accounting:write", name: "Saisir et modifier les écritures comptables", module: "ACCOUNTING", action: "UPDATE" },
  { code: "audit:read", name: "Consulter le journal d'audit", module: "AUDIT", action: "READ" },
];

async function main() {
  console.log("🚀 Starting Mlahfna Holding OS database seed...");

  // 1. Seed Core Permissions
  console.log("🔐 Seeding permissions...");
  const permissionsMap = new Map<string, string>();
  for (const perm of CORE_PERMISSIONS) {
    const upserted = await prisma.permission.upsert({
      where: { code: perm.code },
      update: {
        name: perm.name,
        module: perm.module,
        action: perm.action,
      },
      create: perm,
    });
    permissionsMap.set(perm.code, upserted.id);
  }

  // 2. Seed Roles
  console.log("👑 Seeding roles...");
  const allPermissionConnections = Array.from(permissionsMap.values()).map((id) => ({ id }));

  const superAdminRole = await prisma.role.upsert({
    where: { code: "SUPER_ADMIN" },
    update: {
      name: "Super Administrateur",
      description: "Accès total à toutes les sociétés, utilisateurs et modules du groupe Mlahfna",
      isSystem: true,
      permissions: { set: allPermissionConnections },
    },
    create: {
      code: "SUPER_ADMIN",
      name: "Super Administrateur",
      description: "Accès total à toutes les sociétés, utilisateurs et modules du groupe Mlahfna",
      isSystem: true,
      permissions: { connect: allPermissionConnections },
    },
  });

  await prisma.role.upsert({
    where: { code: "ACCOUNTANT" },
    update: {
      name: "Expert Comptable / Comptable",
      description: "Gestion du Plan Comptable Marocain (CGNC) et opérations comptables",
      isSystem: true,
    },
    create: {
      code: "ACCOUNTANT",
      name: "Expert Comptable / Comptable",
      description: "Gestion du Plan Comptable Marocain (CGNC) et opérations comptables",
      isSystem: true,
      permissions: {
        connect: [
          { code: "companies:read" },
          { code: "accounting:read" },
          { code: "accounting:write" },
        ],
      },
    },
  });

  await prisma.role.upsert({
    where: { code: "AUDITOR" },
    update: {
      name: "Auditeur Interne",
      description: "Accès en lecture seule aux états financiers et journaux d'audit",
      isSystem: true,
    },
    create: {
      code: "AUDITOR",
      name: "Auditeur Interne",
      description: "Accès en lecture seule aux états financiers et journaux d'audit",
      isSystem: true,
      permissions: {
        connect: [
          { code: "companies:read" },
          { code: "accounting:read" },
          { code: "audit:read" },
        ],
      },
    },
  });

  // 3. Seed Headquarters Company
  console.log("🏢 Seeding default Holding Company...");
  const company = await prisma.company.upsert({
    where: { code: "MLAHFNA-HQ" },
    update: {
      name: "Mlahfna Holding S.A.",
      legalForm: "SA",
      currency: "MAD",
      country: "MA",
      city: "Casablanca",
      email: "contact@mlahfna.ma",
    },
    create: {
      code: "MLAHFNA-HQ",
      name: "Mlahfna Holding S.A.",
      legalForm: "SA",
      ice: "001234567000089",
      ifNumber: "12345678",
      rc: "543210",
      cnss: "8765432",
      patente: "32109876",
      currency: "MAD",
      country: "MA",
      city: "Casablanca",
      address: "Boulevard d'Anfa, Casablanca, Maroc",
      email: "contact@mlahfna.ma",
      phone: "+212 522 00 00 00",
      isActive: true,
    },
  });

  // 4. Seed Super Admin User (admin@mlahfna.ma / ChangeMe123!)
  console.log("👤 Seeding Super Admin user (admin@mlahfna.ma)...");
  const passwordHash = await bcrypt.hash("ChangeMe123!", 12);

  const superAdmin = await prisma.user.upsert({
    where: { email: "admin@mlahfna.ma" },
    update: {
      passwordHash,
      name: "Super Admin Mlahfna",
      firstName: "Super",
      lastName: "Admin",
      roleId: superAdminRole.id,
      companyId: company.id,
      isActive: true,
    },
    create: {
      email: "admin@mlahfna.ma",
      passwordHash,
      name: "Super Admin Mlahfna",
      firstName: "Super",
      lastName: "Admin",
      roleId: superAdminRole.id,
      companyId: company.id,
      isActive: true,
    },
  });

  // Seed Mouhmed Elgouz Super Admin (Elgouz@mlahfna.ma / Sh227524)
  console.log("👤 Seeding Super Admin Mouhmed Elgouz (Elgouz@mlahfna.ma)...");
  const elgouzPasswordHash = await bcrypt.hash("Sh227524", 12);
  await prisma.user.upsert({
    where: { email: "Elgouz@mlahfna.ma" },
    update: {
      passwordHash: elgouzPasswordHash,
      name: "Mouhmed Elgouz",
      firstName: "Mouhmed",
      lastName: "Elgouz",
      roleId: superAdminRole.id,
      companyId: company.id,
      isActive: true,
    },
    create: {
      email: "Elgouz@mlahfna.ma",
      passwordHash: elgouzPasswordHash,
      name: "Mouhmed Elgouz",
      firstName: "Mouhmed",
      lastName: "Elgouz",
      roleId: superAdminRole.id,
      companyId: company.id,
      isActive: true,
    },
  });

  // 5. Seed Moroccan Plan Comptable Général (CGNC)
  console.log(`📊 Seeding Moroccan Plan Comptable (CGNC) (${MOROCCAN_CGNC_ACCOUNTS.length} accounts)...`);
  for (const item of MOROCCAN_CGNC_ACCOUNTS) {
    const level = item.code.length;
    const parentCode = level > 1 ? item.code.slice(0, -1) : null;

    await prisma.account.upsert({
      where: {
        code_companyId: {
          code: item.code,
          companyId: company.id,
        },
      },
      update: {
        name: item.name,
        nameAr: item.nameAr ?? null,
        classNumber: item.classNumber,
        level,
        type: item.type,
        normalBalance: item.normalBalance,
        isSummary: item.isSummary ?? false,
        parentCode,
        isActive: true,
      },
      create: {
        code: item.code,
        name: item.name,
        nameAr: item.nameAr ?? null,
        classNumber: item.classNumber,
        level,
        type: item.type,
        normalBalance: item.normalBalance,
        isSummary: item.isSummary ?? false,
        parentCode,
        companyId: company.id,
        isActive: true,
      },
    });
  }

  // 6. Create initial AuditLog
  await prisma.auditLog.create({
    data: {
      action: "SYSTEM_SEED_COMPLETED",
      entity: "System",
      entityId: company.id,
      userId: superAdmin.id,
      companyId: company.id,
      details: {
        adminEmail: superAdmin.email,
        companyCode: company.code,
        cgncAccountsCount: MOROCCAN_CGNC_ACCOUNTS.length,
        permissionsCount: CORE_PERMISSIONS.length,
      },
    },
  });

  console.log("✅ Seed completed successfully!");
  console.log(`   - Company: ${company.name} (${company.code})`);
  console.log(`   - Super Admin: ${superAdmin.email} / password: ChangeMe123!`);
  console.log(`   - Moroccan CGNC Accounts seeded: ${MOROCCAN_CGNC_ACCOUNTS.length}`);
}

main()
  .catch((error) => {
    console.error("❌ Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
