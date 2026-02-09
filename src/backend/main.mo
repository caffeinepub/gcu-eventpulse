import Map "mo:core/Map";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Time "mo:core/Time";
import Text "mo:core/Text";
import Principal "mo:core/Principal";
import List "mo:core/List";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Int "mo:core/Int";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";

actor {
  // Include authorization and storage components
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  // Types
  public type UserProfile = {
    name : Text;
    usn : ?Text;
    department : ?Text;
    semester : ?Nat;
    appRole : AppRole;
  };

  public type AppRole = {
    #superAdmin;
    #eventManager;
    #approver;
    #attendee;
  };

  public type Venue = {
    id : Nat;
    name : Text;
    category : VenueCategory;
    status : VenueStatus;
  };

  public type VenueCategory = {
    #auditorium;
    #theatre;
    #convention;
    #sportsHall;
  };

  public type VenueStatus = {
    #available;
    #underMaintenance;
  };

  public type CheckIn = {
    userId : Principal;
    eventId : Text;
    timestamp : Int;
    dob : Int;
  };

  module CheckIn {
    public func compare(a : CheckIn, b : CheckIn) : Order.Order {
      switch (Int.compare(a.timestamp, b.timestamp)) {
        case (#equal) { a.userId.toText().compare(b.userId.toText()) };
        case (order) { order };
      };
    };
  };

  // State
  let venues = Map.empty<Nat, Venue>();
  let checkIns = List.empty<CheckIn>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // Helper function to check application-level roles
  func hasAppRole(caller : Principal, requiredRole : AppRole) : Bool {
    switch (userProfiles.get(caller)) {
      case (null) { false };
      case (?profile) {
        switch (requiredRole, profile.appRole) {
          case (#superAdmin, #superAdmin) { true };
          case (#eventManager, #superAdmin) { true };
          case (#eventManager, #eventManager) { true };
          case (#approver, #superAdmin) { true };
          case (#approver, #approver) { true };
          case (#attendee, _) { true }; // All roles can be attendees
          case (_, _) { false };
        };
      };
    };
  };

  func isEventManagerOrAdmin(caller : Principal) : Bool {
    AccessControl.isAdmin(accessControlState, caller) or hasAppRole(caller, #eventManager);
  };

  func isApproverOrAdmin(caller : Principal) : Bool {
    AccessControl.isAdmin(accessControlState, caller) or hasAppRole(caller, #approver);
  };

  // User Profile Functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Venue Functions
  public shared ({ caller }) func addVenue(name : Text, category : VenueCategory) : async Nat {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can add venues");
    };
    let id = Int.abs(Time.now());
    let venue : Venue = {
      id;
      name;
      category;
      status = #available;
    };
    venues.add(id, venue);
    id;
  };

  public shared ({ caller }) func updateVenueStatus(venueId : Nat, status : VenueStatus) : async Bool {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can update venue status");
    };
    switch (venues.get(venueId)) {
      case (null) { false };
      case (?venue) {
        let updatedVenue = {
          id = venue.id;
          name = venue.name;
          category = venue.category;
          status = status;
        };
        venues.add(venueId, updatedVenue);
        true;
      };
    };
  };

  public query ({ caller }) func getVenuesByCategory(category : VenueCategory) : async [Venue] {
    // Public read access - any authenticated user can view venues
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view venues");
    };
    let iter = venues.values();
    let filtered = iter.filter(
      func(venue) {
        venue.category == category and venue.status == #available;
      }
    );
    filtered.toArray();
  };

  // Check-In Functions
  public shared ({ caller }) func checkIn(userId : Principal, eventId : Text, dob : Int) : async Bool {
    // Only event managers, admins, or the user themselves can check in
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can check in");
    };
    if (caller != userId and not isEventManagerOrAdmin(caller)) {
      Runtime.trap("Unauthorized: Can only check in yourself or must be event manager/admin");
    };

    let checkInRecord : CheckIn = {
      userId;
      eventId;
      timestamp = Int.abs(Time.now());
      dob;
    };
    checkIns.add(checkInRecord);
    true;
  };

  public query ({ caller }) func getCheckInsByEvent(eventId : Text) : async [CheckIn] {
    // Event managers and admins can view all check-ins
    if (not isEventManagerOrAdmin(caller)) {
      Runtime.trap("Unauthorized: Only event managers and admins can view check-ins");
    };
    let filtered = checkIns.toArray().filter(
      func(checkIn) {
        checkIn.eventId == eventId;
      }
    );
    filtered.sort();
  };

  public query ({ caller }) func getMyCheckIns() : async [CheckIn] {
    // Users can view their own check-ins
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view check-ins");
    };
    let filtered = checkIns.toArray().filter(
      func(checkIn) {
        checkIn.userId == caller;
      }
    );
    filtered.sort();
  };

  // Data Transformation Functions
  public query ({ caller }) func getAllVenuesByCategories() : async [(VenueCategory, Nat)] {
    // Event managers and admins can view venue statistics
    if (not isEventManagerOrAdmin(caller)) {
      Runtime.trap("Unauthorized: Only event managers and admins can view venue statistics");
    };
    let categories = [#auditorium, #theatre, #convention, #sportsHall];
    let data = categories.map(
      func(category) {
        let venuesByCat = venues.values().toArray().filter(
          func(venue) {
            venue.category == category and venue.status == #available;
          }
        );
        (category, venuesByCat.size());
      }
    );
    data;
  };

  // Get Available Venues
  public query ({ caller }) func getAllAvailableVenues() : async [Venue] {
    // Any authenticated user can view available venues
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view venues");
    };
    let iter = venues.values();
    let filtered = iter.filter(
      func(venue) {
        venue.status == #available;
      }
    );
    filtered.toArray();
  };

  // Get All Check-Ins
  public query ({ caller }) func getAllCheckIns() : async [CheckIn] {
    // Only admins can view all check-ins across all events
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view all check-ins");
    };
    checkIns.toArray().sort();
  };

  // Get Venues By Category and Status
  public query ({ caller }) func getVenuesByCategoryAndStatus(category : VenueCategory, status : VenueStatus) : async [Venue] {
    // Event managers and admins can filter venues by status
    if (not isEventManagerOrAdmin(caller)) {
      Runtime.trap("Unauthorized: Only event managers and admins can filter venues by status");
    };
    let iter = venues.values();
    let filtered = iter.filter(
      func(venue) {
        venue.category == category and venue.status == status;
      }
    );
    filtered.toArray();
  };

  // Admin function to assign application roles
  public shared ({ caller }) func assignAppRole(user : Principal, role : AppRole) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can assign application roles");
    };
    switch (userProfiles.get(user)) {
      case (null) {
        // Create new profile with role
        let profile : UserProfile = {
          name = "";
          usn = null;
          department = null;
          semester = null;
          appRole = role;
        };
        userProfiles.add(user, profile);
      };
      case (?existingProfile) {
        // Update existing profile with new role
        let updatedProfile : UserProfile = {
          name = existingProfile.name;
          usn = existingProfile.usn;
          department = existingProfile.department;
          semester = existingProfile.semester;
          appRole = role;
        };
        userProfiles.add(user, updatedProfile);
      };
    };
  };

  // Admin function to view all users
  public query ({ caller }) func getAllUsers() : async [(Principal, UserProfile)] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view all users");
    };
    userProfiles.entries().toArray();
  };
};
