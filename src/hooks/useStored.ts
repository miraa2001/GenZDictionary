import { useState,useEffect } from 'react';
import { readStorage,writeStorage } from '../utils/storage';
export function useStored<T>(key:string,fallback:T,valid:(value:unknown)=>value is T) {
 const [value,setValue]=useState<T>(()=>readStorage(key,fallback,valid));
 const [available,setAvailable]=useState(true);
 useEffect(()=>{setAvailable(writeStorage(key,value));},[key,value]);
 return [value,setValue,available] as const;
}
