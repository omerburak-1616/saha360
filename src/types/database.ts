export type UserRole = "admin" | "santiye_sefi" | "calisan";
export type SiteStatus = "planli" | "devam" | "tamamlandi";
export type TaskStatus = "bekliyor" | "devam" | "tamamlandi";
export type MaterialRequestStatus = "beklemede" | "onaylandi" | "reddedildi";
export type StockDirection = "giris" | "cikis";
export type FinanceKind = "gelir" | "gider";
export type IsgChecklistStatus = "acik" | "tamamlandi";
export type IsgWatchStatus = "acik" | "inceleniyor" | "kapatildi";
export type IsgLevel = "dusuk" | "orta" | "yuksek";
export type IsgIncidentKind = "kaza" | "ramak_kala";
export type IsgActionStatus = "bekliyor" | "devam" | "tamamlandi";

export type ProfileRow = {
  id: string;
  full_name: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
};

export type SiteRow = {
  id: string;
  name: string;
  location: string;
  status: SiteStatus;
  start_date: string | null;
  description: string;
  created_at: string;
};

export type SiteMemberRow = {
  id: string;
  site_id: string;
  user_id: string;
  created_at: string;
};

export type AnnouncementRow = {
  id: string;
  site_id: string;
  title: string;
  body: string;
  created_by: string;
  created_at: string;
};

export type TaskRow = {
  id: string;
  site_id: string;
  title: string;
  description: string;
  assignee_id: string | null;
  status: TaskStatus;
  due_date: string | null;
  created_by: string;
  created_at: string;
};

export type DailyReportRow = {
  id: string;
  site_id: string;
  report_date: string;
  summary: string;
  created_by: string;
  created_at: string;
};

export type MaterialRow = {
  id: string;
  site_id: string;
  name: string;
  unit: string;
  quantity: number;
  created_at: string;
};

export type MaterialRequestRow = {
  id: string;
  site_id: string;
  material_name: string;
  quantity: number;
  unit: string;
  status: MaterialRequestStatus;
  note: string;
  requested_by: string;
  reviewed_by: string | null;
  created_at: string;
};

export type StockMovementRow = {
  id: string;
  site_id: string;
  material_id: string;
  direction: StockDirection;
  quantity: number;
  note: string;
  created_by: string;
  created_at: string;
};

export type FinanceEntryRow = {
  id: string;
  site_id: string;
  kind: FinanceKind;
  amount: number;
  category: string;
  entry_date: string;
  note: string;
  created_by: string;
  created_at: string;
};

export type IsgChecklistRow = {
  id: string;
  created_at: string;
  site_id: string;
  title: string;
  status: IsgChecklistStatus;
  created_by: string;
};

export type IsgChecklistItemRow = {
  id: string;
  created_at: string;
  site_id: string;
  checklist_id: string;
  label: string;
  is_done: boolean;
  done_by: string | null;
  sort_order: number;
};

export type IsgHazardRow = {
  id: string;
  created_at: string;
  site_id: string;
  title: string;
  description: string;
  place: string;
  level: IsgLevel;
  status: IsgWatchStatus;
  reported_by: string;
};

export type IsgIncidentRow = {
  id: string;
  created_at: string;
  site_id: string;
  kind: IsgIncidentKind;
  title: string;
  description: string;
  happened_on: string;
  status: IsgWatchStatus;
  reported_by: string;
};

export type IsgActionRow = {
  id: string;
  created_at: string;
  site_id: string;
  hazard_id: string | null;
  incident_id: string | null;
  title: string;
  assignee_id: string;
  status: IsgActionStatus;
  due_date: string | null;
  created_by: string;
};

export type DocumentRow = {
  id: string;
  site_id: string;
  storage_path: string;
  file_name: string;
  mime: string;
  size_bytes: number;
  uploaded_by: string;
  created_at: string;
};

type Insert<Row, Optional extends keyof Row> = Partial<Pick<Row, Optional>> &
  Omit<Row, Optional>;

type Table<Row extends Record<string, unknown>, Optional extends keyof Row> = {
  Row: Row;
  Insert: Insert<Row, Optional>;
  Update: Partial<Row>;
  Relationships: [];
};

export type Database = {
  public: {
    Tables: {
      profiles: Table<ProfileRow, "is_active" | "created_at">;
      sites: Table<
        SiteRow,
        "id" | "location" | "status" | "start_date" | "description" | "created_at"
      >;
      site_members: Table<SiteMemberRow, "id" | "created_at">;
      announcements: Table<AnnouncementRow, "id" | "created_at">;
      tasks: Table<
        TaskRow,
        "id" | "description" | "assignee_id" | "status" | "due_date" | "created_at"
      >;
      daily_reports: Table<DailyReportRow, "id" | "created_at">;
      materials: Table<MaterialRow, "id" | "quantity" | "created_at">;
      material_requests: Table<
        MaterialRequestRow,
        "id" | "status" | "reviewed_by" | "created_at"
      >;
      stock_movements: Table<StockMovementRow, "id" | "note" | "created_at">;
      finance_entries: Table<FinanceEntryRow, "id" | "note" | "created_at">;
      documents: Table<DocumentRow, "id" | "created_at">;
      isg_checklists: Table<IsgChecklistRow, "id" | "created_at" | "status">;
      isg_checklist_items: Table<
        IsgChecklistItemRow,
        "id" | "created_at" | "is_done" | "done_by"
      >;
      isg_hazards: Table<IsgHazardRow, "id" | "created_at" | "status">;
      isg_incidents: Table<IsgIncidentRow, "id" | "created_at" | "status">;
      isg_actions: Table<
        IsgActionRow,
        "id" | "created_at" | "status" | "due_date" | "hazard_id" | "incident_id"
      >;
    };
    Views: {
      member_display_names: {
        Row: { id: string; full_name: string };
        Relationships: [];
      };
    };
    Functions: {
      app_role: { Args: Record<PropertyKey, never>; Returns: string | null };
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean };
      is_site_member: { Args: { target_site: string }; Returns: boolean };
      is_site_chief: { Args: { target_site: string }; Returns: boolean };
      storage_site_id: { Args: { object_name: string }; Returns: string | null };
      approve_material_request: { Args: { request_id: string }; Returns: undefined };
      create_material: {
        Args: {
          p_site_id: string;
          p_material_name: string;
          p_material_unit: string;
          p_initial_quantity: number;
        };
        Returns: undefined;
      };
    };
  };
};
