import { useUserStoreHook } from "@/store/modules/user";

function matchPermPrefix(requiredPerm: string, perm: string): boolean {
  if (requiredPerm.endsWith("*")) {
    requiredPerm = requiredPerm.slice(0, -1);
    return perm.startsWith(requiredPerm);
  } else {
    return requiredPerm === perm;
  }
}

function anyMatchPermPrefix(requiredPerms: string[], perm: string): boolean {
  for (const requiredPerm of requiredPerms) {
    if (matchPermPrefix(requiredPerm, perm)) {
      return true;
    }
  }
  return false;
}

export function hasPermission(requiredPerms: string[]) {
  const { roles, perms } = useUserStoreHook().user;
  if (roles.includes("ROOT")) {
    return true;
  }
  const hasPerm = perms?.some((perm) => {
    return anyMatchPermPrefix(requiredPerms, perm);
  });
  return hasPerm;
}
