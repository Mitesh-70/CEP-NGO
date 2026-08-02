import { createContext, useContext } from "react";

export interface BackgroundUpload {
  id: string;
  count: number;
  text: string;
  date: string;
  localImages: string[];
}

interface PortalContextType {
  authorized: boolean;
  myUserId: string;
  backgroundUploads: BackgroundUpload[];
  addBackgroundUpload: (upload: BackgroundUpload) => void;
  removeBackgroundUpload: (id: string) => void;
}

export const PortalContext = createContext<PortalContextType>({
  authorized: false,
  myUserId: "",
  backgroundUploads: [],
  addBackgroundUpload: () => {},
  removeBackgroundUpload: () => {},
});

export function usePortal() {
  return useContext(PortalContext);
}
