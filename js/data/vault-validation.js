// Actual Core boundary, separate from the structural validator used by schema fixtures.
import {validatePayload,isFoundation} from './validation.js';
import {auditHistory} from '../history/projections.js';
export function validateVaultPayload(data){
 try{return validatePayload(data)&&(isFoundation(data)||auditHistory(data).valid);}
 catch{return false;}
}
