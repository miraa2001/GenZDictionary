export function readStorage<T>(key:string,fallback:T,valid:(value:unknown)=>value is T):T {
 try { const raw=localStorage.getItem(`genz-${key}`); if(raw===null)return fallback; const value:unknown=JSON.parse(raw); return valid(value)?value:fallback; } catch { return fallback; }
}
export function writeStorage(key:string,value:unknown) {
 try { localStorage.setItem(`genz-${key}`,JSON.stringify(value)); return true; } catch { return false; }
}
