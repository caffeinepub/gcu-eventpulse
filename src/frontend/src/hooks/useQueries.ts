import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { UserProfile, AppRole, Venue, VenueCategory, VenueStatus, CheckIn } from '../backend';

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

export function useGetAllUsers() {
  const { actor, isFetching } = useActor();

  return useQuery<Array<[string, UserProfile]>>({
    queryKey: ['allUsers'],
    queryFn: async () => {
      if (!actor) return [];
      const users = await actor.getAllUsers();
      return users.map(([principal, profile]) => [principal.toString(), profile]);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAssignAppRole() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ userPrincipal, role }: { userPrincipal: string; role: AppRole }) => {
      if (!actor) throw new Error('Actor not available');
      const { Principal } = await import('@dfinity/principal');
      const principal = Principal.fromText(userPrincipal);
      return actor.assignAppRole(principal, role);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allUsers'] });
    },
  });
}

export function useGetAllAvailableVenues() {
  const { actor, isFetching } = useActor();

  return useQuery<Venue[]>({
    queryKey: ['venues', 'available'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllAvailableVenues();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetVenuesByCategory(category: VenueCategory) {
  const { actor, isFetching } = useActor();

  return useQuery<Venue[]>({
    queryKey: ['venues', 'category', category],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getVenuesByCategory(category);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddVenue() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ name, category }: { name: string; category: VenueCategory }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addVenue(name, category);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['venues'] });
    },
  });
}

export function useUpdateVenueStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ venueId, status }: { venueId: bigint; status: VenueStatus }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateVenueStatus(venueId, status);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['venues'] });
    },
  });
}

export function useCheckIn() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ userId, eventId, dob }: { userId: string; eventId: string; dob: bigint }) => {
      if (!actor) throw new Error('Actor not available');
      const { Principal } = await import('@dfinity/principal');
      const principal = Principal.fromText(userId);
      return actor.checkIn(principal, eventId, dob);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['checkIns'] });
    },
  });
}

export function useGetCheckInsByEvent(eventId: string) {
  const { actor, isFetching } = useActor();

  return useQuery<CheckIn[]>({
    queryKey: ['checkIns', 'event', eventId],
    queryFn: async () => {
      if (!actor) return [];
      const checkIns = await actor.getCheckInsByEvent(eventId);
      return checkIns.map(ci => ({
        ...ci,
        userId: ci.userId,
      }));
    },
    enabled: !!actor && !isFetching && !!eventId,
    refetchInterval: 5000, // Poll every 5 seconds for near-real-time updates
  });
}

export function useGetMyCheckIns() {
  const { actor, isFetching } = useActor();

  return useQuery<CheckIn[]>({
    queryKey: ['checkIns', 'my'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyCheckIns();
    },
    enabled: !!actor && !isFetching,
  });
}
