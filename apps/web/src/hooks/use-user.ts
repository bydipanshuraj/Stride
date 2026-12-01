"use client";

import { getCurrentUser, logoutUser } from "@/services/auth.services";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useUser() {
  return useQuery({
    queryKey: ["current-user"],
    queryFn: getCurrentUser,
    staleTime: 5 * 60 * 1000,
  });
}

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: logoutUser,
    onSuccess: async () => {
      await queryClient.cancelQueries();
      queryClient.clear();
      window.location.replace("/signup");
    },
  });
}
