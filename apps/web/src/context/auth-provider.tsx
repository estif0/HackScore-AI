import type { ReactNode } from "react";
import { useEffect } from "react";
import useAuthStore from "../stores/auth-store.tsx";
import type { User } from "../stores/auth-store.tsx";

interface AuthProviderProps {
  children: ReactNode;
}

const AuthProvider = ({ children }: AuthProviderProps) => {
  const login = useAuthStore((state) => state.login);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      login(JSON.parse(storedUser) as User);
    }
  }, [login]);

  return <>{children}</>;
};

export default AuthProvider;
