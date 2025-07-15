import { getUser } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";

const useAuth = () => {
  const query = useQuery({
    queryKey: ["authUser"],
    queryFn: getUser,
    staleTime: Infinity,
    retry: false,
  });
  return query;
};

export default useAuth;
