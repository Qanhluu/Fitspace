const key='fitspace-account-scope';
export function currentScope() {return localStorage.getItem(key);}
export function setScope(value) {
  if(value) localStorage.setItem(key,value);
  else localStorage.removeItem(key);
}
export function scopedKey(base) {
  const scope=currentScope();
  return scope ? base+':account:'+scope : base;
}
