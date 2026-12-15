import { CaseSchema, type CaseData } from '../schemas/caseSchema';
import familyDinnerFa from './family-dinner-pre/fa.json';

export function loadActiveCase(): CaseData {
  return CaseSchema.parse(familyDinnerFa);
}