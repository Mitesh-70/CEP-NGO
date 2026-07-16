import { createContext, useContext } from "react";

interface PortalContextType {
  authorized: boolean;
  myUserId: string;
}

export const PortalContext = createContext<PortalContextType>({
  authorized: false,
  myUserId: "",
});

export function usePortal() {
  return useContext(PortalContext);
}
