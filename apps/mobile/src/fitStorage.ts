import Storage from 'expo-sqlite/kv-store';
const key='life.fit.v1';
export const fitStorage={read:()=>Storage.getItem(key),write:(value:string)=>Storage.setItem(key,value),remove:()=>Storage.removeItem(key)};
