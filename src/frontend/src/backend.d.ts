import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface CheckIn {
    dob: bigint;
    eventId: string;
    userId: Principal;
    timestamp: bigint;
}
export interface Venue {
    id: bigint;
    status: VenueStatus;
    name: string;
    category: VenueCategory;
}
export interface UserProfile {
    usn?: string;
    semester?: bigint;
    appRole: AppRole;
    name: string;
    department?: string;
}
export enum AppRole {
    attendee = "attendee",
    superAdmin = "superAdmin",
    approver = "approver",
    eventManager = "eventManager"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum VenueCategory {
    auditorium = "auditorium",
    convention = "convention",
    sportsHall = "sportsHall",
    theatre = "theatre"
}
export enum VenueStatus {
    underMaintenance = "underMaintenance",
    available = "available"
}
export interface backendInterface {
    addVenue(name: string, category: VenueCategory): Promise<bigint>;
    assignAppRole(user: Principal, role: AppRole): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    checkIn(userId: Principal, eventId: string, dob: bigint): Promise<boolean>;
    getAllAvailableVenues(): Promise<Array<Venue>>;
    getAllCheckIns(): Promise<Array<CheckIn>>;
    getAllUsers(): Promise<Array<[Principal, UserProfile]>>;
    getAllVenuesByCategories(): Promise<Array<[VenueCategory, bigint]>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCheckInsByEvent(eventId: string): Promise<Array<CheckIn>>;
    getMyCheckIns(): Promise<Array<CheckIn>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getVenuesByCategory(category: VenueCategory): Promise<Array<Venue>>;
    getVenuesByCategoryAndStatus(category: VenueCategory, status: VenueStatus): Promise<Array<Venue>>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateVenueStatus(venueId: bigint, status: VenueStatus): Promise<boolean>;
}
