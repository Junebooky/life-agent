const key='life.fit.v1';
export const fitStorage={async read(){return globalThis.localStorage.getItem(key)},async write(value:string){globalThis.localStorage.setItem(key,value)},async remove(){globalThis.localStorage.removeItem(key)}};
