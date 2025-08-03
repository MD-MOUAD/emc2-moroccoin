import { useQuery } from "@tanstack/react-query";
import { findUserByEmail } from "@/lib/api";

export const useFindUserByEmail = (email: string) =>
  useQuery({
    queryKey: ["user-by-email", email],
    queryFn: () => findUserByEmail(email),
    enabled: !!email, // prevent firing with empty string
  });
