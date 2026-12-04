// Fase 1: strikt lege, herkenbare kluis. Geen domeinmutaties vóór fase 2.
export const APP_ID = 'films-series-backlog';
export const SCHEMA = 1;
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
export function initialData() { return { appId: APP_ID, schema: SCHEMA, stage: 'foundation' }; }
export function validatePayload(data) {
  return object(data) && data.appId === APP_ID && data.schema === SCHEMA &&
    data.stage === 'foundation' &&
    Object.keys(data).every(key => ['appId','schema','stage','__pwaSync'].includes(key)) &&
    (!Object.hasOwn(data,'__pwaSync') || object(data.__pwaSync));
}
function requireValid(data) {
  if (!validatePayload(data)) throw new Error('Ongeldige applicatiekluis.');
}
export function migrate(data) { requireValid(data); return structuredClone(data); }
// Core beheert __pwaSync afzonderlijk; geen demo- of onbekende data overnemen.
export function merge(local, remote) {
  requireValid(local); requireValid(remote);
  return initialData();
}
export function getMutationTimestamp() { return null; }

// The only allowed payload at this stage is empty. The later domain model
// must supply history-aware reconciliation; never silently accept foreign data.
export function reconcilePayload(current, incoming, { operation }) {
  if (!['restore','download','force'].includes(operation)) throw new Error('Onbekende hersteloperatie.');
  return merge(current, incoming);
}
