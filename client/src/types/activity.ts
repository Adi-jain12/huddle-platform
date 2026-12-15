export type ActivityStatus = "DRAFT" | "PUBLISHED" | "CANCELLED" | "COMPLETED";

export interface ActivityCategory {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
}

export interface ActivityHost {
  id: string;
  name: string;
  email?: string;
  profileImage?: string | null;
}

export interface Activity {
  id: string;
  title: string;
  description: string;
  coverImage: string | null;
  locationName: string;
  address: string | null;
  startsAt: string;
  endsAt: string | null;
  capacity: number;
  approvedCount: number;
  status: ActivityStatus;
  category: ActivityCategory;
  host: ActivityHost;
  createdAt: string;
  updatedAt: string;
}

export interface ExploreActivity extends Activity {
  pricePerPerson?: number | null;
  popularityScore?: number;
}
