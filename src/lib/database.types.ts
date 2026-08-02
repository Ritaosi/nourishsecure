// Hand-written to match supabase/schema.sql. If you change the schema, run
// `npx supabase gen types typescript --project-id <ref> > src/lib/database.types.ts`
// instead to regenerate this file from the live database.
//
// Shape must match @supabase/postgrest-js's GenericSchema exactly (every
// table/view needs a `Relationships` array, the schema needs `Functions`)
// or the query builder's type inference silently collapses to `never`.

export type Category = "produce" | "bakery" | "dairy" | "prepared" | "pantry" | "other";
export type LocationCategory = "pantry" | "market" | "kitchen" | "garden";
export type DonationStatus = "available" | "claimed" | "completed" | "expired";
export type Tier = "sprout" | "grower" | "harvester" | "champion";
export type RewardKey = "grocery_voucher" | "produce_box" | "transit_pass" | "gift_family";
export type PointsReason = "donation" | "volunteer_shift" | "referral" | "lesson" | "redemption";

type ProfilesRow = {
  id: string;
  full_name: string | null;
  role: "individual" | "organization";
  avatar_url: string | null;
  points: number;
  tier: Tier;
  created_at: string;
};

type LocationsRow = {
  id: string;
  name: string;
  category: LocationCategory;
  address: string;
  hours: string | null;
  lat: number;
  lng: number;
  image_url: string | null;
  tags: string[];
  phone: string | null;
  website: string | null;
  created_at: string;
};

type DonationsRow = {
  id: string;
  donor_id: string;
  food_type: string;
  category: Category;
  quantity_label: string;
  quantity_lbs: number;
  best_before: string | null;
  pickup_window_start: string | null;
  pickup_window_end: string | null;
  pickup_address: string;
  pickup_lat: number | null;
  pickup_lng: number | null;
  notes: string | null;
  photo_url: string | null;
  safety_checked: boolean;
  status: DonationStatus;
  claimed_by: string | null;
  points_awarded: number;
  created_at: string;
};

type PointsTransactionsRow = {
  id: string;
  user_id: string;
  amount: number;
  reason: PointsReason;
  related_donation_id: string | null;
  created_at: string;
};

type RedemptionsRow = {
  id: string;
  user_id: string;
  reward_key: RewardKey;
  reward_label: string;
  points_spent: number;
  status: "pending" | "fulfilled";
  created_at: string;
};

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: ProfilesRow;
        Insert: Partial<ProfilesRow> & { id: string };
        Update: Partial<ProfilesRow>;
        Relationships: [];
      };
      locations: {
        Row: LocationsRow;
        Insert: Partial<LocationsRow>;
        Update: Partial<LocationsRow>;
        Relationships: [];
      };
      donations: {
        Row: DonationsRow;
        Insert: Partial<DonationsRow> & {
          donor_id: string;
          food_type: string;
          quantity_label: string;
          pickup_address: string;
        };
        Update: Partial<DonationsRow>;
        Relationships: [
          {
            foreignKeyName: "donations_donor_id_fkey";
            columns: ["donor_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      points_transactions: {
        Row: PointsTransactionsRow;
        Insert: Partial<PointsTransactionsRow> & {
          user_id: string;
          amount: number;
          reason: PointsReason;
        };
        Update: Partial<PointsTransactionsRow>;
        Relationships: [];
      };
      redemptions: {
        Row: RedemptionsRow;
        Insert: Partial<RedemptionsRow> & {
          user_id: string;
          reward_key: RewardKey;
          reward_label: string;
          points_spent: number;
        };
        Update: Partial<RedemptionsRow>;
        Relationships: [];
      };
    };
    Views: {
      impact_stats: {
        Row: {
          pounds_rescued: number;
          meals_redirected: number;
          co2e_avoided_kg: number;
          active_donors: number;
          donation_count: number;
        };
        Relationships: [];
      };
      impact_by_category: {
        Row: {
          category: Category;
          pounds: number;
        };
        Relationships: [];
      };
      impact_weekly: {
        Row: {
          week_start: string;
          pounds: number;
        };
        Relationships: [];
      };
      donor_leaderboard: {
        Row: {
          id: string;
          full_name: string;
          points: number;
          tier: Tier;
          pounds_donated: number;
        };
        Relationships: [];
      };
    };
    Functions: Record<string, never>;
  };
}
