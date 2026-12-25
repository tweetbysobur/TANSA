// Someone who opens an invite link should land on the person who sent it, even after signing up.
const KEY = "tansa-add";
export const USERNAME = /^[a-z0-9_.]{3,30}$/i;

export function keepInvite() {
  const add = new URLSearchParams(location.search).get("add");
  if (add && USERNAME.test(add)) localStorage.setItem(KEY, add);
}

export function takeInvite() {
  const add = localStorage.getItem(KEY);
  localStorage.removeItem(KEY);
  return add && USERNAME.test(add) ? add : null;
}
