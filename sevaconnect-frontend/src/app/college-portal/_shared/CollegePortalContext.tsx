import { createContext, useContext } from "react";

interface CollegePortalContextType {
  authorized: boolean;
  myUserId: string;
}

export const CollegePortalContext = createContext<CollegePortalContextType>({
  authorized: false,
  myUserId: "",
});

export function useCollegePortal() {
  return useContext(CollegePortalContext);
}
