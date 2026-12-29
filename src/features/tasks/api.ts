import { userError } from "../../lib/db-error.ts";
import type { ParseResult } from "../../lib/input.ts";
import { isIsoDate, isUuid } from "../../lib/input.ts";
import { CHOICE_SIZE, pageRange, takePage } from "../../lib/pagination.ts";
import { supabase } from "../../lib/supabase.ts";
import type { TaskStatus, UserRole } from "../../types/database.ts";

const TASK_STATUSES: readonly TaskStatus[] = ["bekliyor", "devam", "tamamlandi"];

export const TASK_STATUS_LABEL: Record<TaskStatus, string> = {
  bekliyor: "Bekliyor",
  devam: "Devam ediyor",
  tamamlandi: "Tamamlandı",
};

export type TaskInput = {
  siteId: string;
  title: string;
  description: string;
  assigneeId: string;
  dueDate: string;
};

export type TaskListRow = {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  dueDate: string | null;
  siteName: string;
  assigneeName: string;
};

export type TaskRecord = {
  id: string;
  siteId: string;
  title: string;
  description: string;
  assigneeId: string;
  dueDate: string;
};

export type AssigneeChoice = {
  id: string;
  fullName: string;
};

export function tasksPath(role: UserRole): string {
  if (role === "admin") {
    return "/admin/gorevler";
  }
  if (role === "santiye_sefi") {
    return "/sef/gorevler";
  }
  return "/calisan/gorevler";
}

export function isTaskStatus(value: string): value is TaskStatus {
  return TASK_STATUSES.includes(value as TaskStatus);
}

export function parseTaskForm(input: {
  siteId: string;
  title: string;
  description: string;
  assigneeId: string;
  dueDate: string;
}): ParseResult<TaskInput> {
  const errors: Record<string, string> = {};
  const title = input.title.trim();
  const description = input.description.trim();
  if (!isUuid(input.siteId)) {
    errors["task-site"] = "Şantiye seçin.";
  }
  if (title.length < 1) {
    errors["task-title"] = "Başlık zorunludur.";
  } else if (title.length > 160) {
    errors["task-title"] = "Başlık en fazla 160 karakter olabilir.";
  }
  if (description.length > 2000) {
    errors["task-description"] = "Açıklama en fazla 2000 karakter olabilir.";
  }
  if (!isUuid(input.assigneeId)) {
    errors["task-assignee"] = "Atanan kişiyi seçin.";
  }
  if (!isIsoDate(input.dueDate)) {
    errors["task-due"] = "Son tarih geçerli değil.";
  }
  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }
  return {
    ok: true,
    value: {
      siteId: input.siteId,
      title,
      description,
      assigneeId: input.assigneeId,
      dueDate: input.dueDate,
    },
  };
}

export async function listSiteAssignees(
  siteId: string,
): Promise<{ rows: AssigneeChoice[]; hasMore: boolean }> {
  if (!isUuid(siteId)) {
    throw new Error("Kayıt bulunamadı.");
  }
  const { from, to } = pageRange(0, CHOICE_SIZE);
  const { data, error } = await supabase
    .from("site_members")
    .select("user_id")
    .eq("site_id", siteId)
    .order("created_at", { ascending: true })
    .range(from, to);
  if (error) {
    throw userError(error, "Üyeler alınamadı.");
  }
  const pageResult = takePage(data ?? [], CHOICE_SIZE);
  const ids = pageResult.rows.map((row) => row.user_id);
  if (ids.length === 0) {
    return { rows: [], hasMore: false };
  }
  const { data: profiles, error: profileError } = await supabase
    .from("profiles")
    .select("id, full_name, role, is_active")
    .in("id", ids)
    .eq("is_active", true)
    .in("role", ["santiye_sefi", "calisan"]);
  if (profileError) {
    throw userError(profileError, "Üyeler alınamadı.");
  }
  const byId = new Map((profiles ?? []).map((row) => [row.id, row.full_name]));
  return {
    hasMore: pageResult.hasMore,
    rows: ids.flatMap((id) => {
      const fullName = byId.get(id);
      if (!fullName) {
        return [];
      }
      return [{ id, fullName }];
    }),
  };
}

export async function listTasks(input: {
  siteId: string | null;
  assigneeId: string | null;
  status: TaskStatus | null;
  page: number;
}): Promise<{ rows: TaskListRow[]; hasMore: boolean }> {
  if (input.siteId !== null && !isUuid(input.siteId)) {
    throw new Error("Kayıt bulunamadı.");
  }
  if (input.assigneeId !== null && !isUuid(input.assigneeId)) {
    throw new Error("Kayıt bulunamadı.");
  }
  const { from, to } = pageRange(input.page);
  let query = supabase
    .from("tasks")
    .select("id, site_id, title, description, assignee_id, status, due_date")
    .order("created_at", { ascending: false });
  if (input.siteId) {
    query = query.eq("site_id", input.siteId);
  }
  if (input.assigneeId) {
    query = query.eq("assignee_id", input.assigneeId);
  }
  if (input.status) {
    query = query.eq("status", input.status);
  }
  const { data, error } = await query.range(from, to);
  if (error) {
    throw userError(error, "Görevler alınamadı.");
  }
  const pageResult = takePage(data ?? []);
  const siteIds = [...new Set(pageResult.rows.map((row) => row.site_id))];
  const assigneeIds = [
    ...new Set(
      pageResult.rows.flatMap((row) => (row.assignee_id ? [row.assignee_id] : [])),
    ),
  ];
  const siteNames = new Map<string, string>();
  const assigneeNames = new Map<string, string>();
  if (siteIds.length > 0) {
    const { data: sites, error: siteError } = await supabase
      .from("sites")
      .select("id, name")
      .in("id", siteIds);
    if (siteError) {
      throw userError(siteError, "Görevler alınamadı.");
    }
    for (const site of sites ?? []) {
      siteNames.set(site.id, site.name);
    }
  }
  if (assigneeIds.length > 0) {
    const { data: profiles, error: profileError } = await supabase
      .from("profiles")
      .select("id, full_name")
      .in("id", assigneeIds);
    if (profileError) {
      throw userError(profileError, "Görevler alınamadı.");
    }
    for (const profile of profiles ?? []) {
      assigneeNames.set(profile.id, profile.full_name);
    }
  }
  return {
    hasMore: pageResult.hasMore,
    rows: pageResult.rows.flatMap((row) => {
      if (!isTaskStatus(row.status)) {
        return [];
      }
      return [
        {
          id: row.id,
          title: row.title,
          description: row.description,
          status: row.status,
          dueDate: row.due_date,
          siteName: siteNames.get(row.site_id) ?? "—",
          assigneeName: row.assignee_id
            ? (assigneeNames.get(row.assignee_id) ?? "—")
            : "—",
        },
      ];
    }),
  };
}

export async function readTask(id: string): Promise<TaskRecord | null> {
  if (!isUuid(id)) {
    return null;
  }
  const { data, error } = await supabase
    .from("tasks")
    .select("id, site_id, title, description, assignee_id, due_date")
    .eq("id", id)
    .maybeSingle();
  if (error) {
    throw userError(error, "Kayıt bulunamadı.");
  }
  if (!data || !data.assignee_id || !data.due_date) {
    return null;
  }
  return {
    id: data.id,
    siteId: data.site_id,
    title: data.title,
    description: data.description,
    assigneeId: data.assignee_id,
    dueDate: data.due_date,
  };
}

async function assertAssignee(siteId: string, assigneeId: string): Promise<void> {
  const { data: member, error: memberError } = await supabase
    .from("site_members")
    .select("user_id")
    .eq("site_id", siteId)
    .eq("user_id", assigneeId)
    .maybeSingle();
  if (memberError) {
    throw userError(memberError, "Görev kaydedilemedi.");
  }
  if (!member) {
    throw new Error("Atanan kişi bu şantiyenin üyesi olmalıdır.");
  }
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, role, is_active")
    .eq("id", assigneeId)
    .maybeSingle();
  if (profileError) {
    throw userError(profileError, "Görev kaydedilemedi.");
  }
  if (
    !profile ||
    !profile.is_active ||
    (profile.role !== "calisan" && profile.role !== "santiye_sefi")
  ) {
    throw new Error("Atanan kişi bu şantiyenin üyesi olmalıdır.");
  }
}

export async function createTask(input: TaskInput, createdBy: string): Promise<void> {
  if (!isUuid(createdBy)) {
    throw new Error("Kayıt bulunamadı.");
  }
  await assertAssignee(input.siteId, input.assigneeId);
  const { error } = await supabase.from("tasks").insert({
    site_id: input.siteId,
    title: input.title,
    description: input.description,
    assignee_id: input.assigneeId,
    due_date: input.dueDate,
    status: "bekliyor",
    created_by: createdBy,
  });
  if (error) {
    throw userError(error, "Görev kaydedilemedi.");
  }
}

export async function updateTask(id: string, input: TaskInput): Promise<void> {
  if (!isUuid(id)) {
    throw new Error("Kayıt bulunamadı.");
  }
  await assertAssignee(input.siteId, input.assigneeId);
  const { data, error } = await supabase
    .from("tasks")
    .update({
      title: input.title,
      description: input.description,
      assignee_id: input.assigneeId,
      due_date: input.dueDate,
    })
    .eq("id", id)
    .eq("site_id", input.siteId)
    .select("id")
    .maybeSingle();
  if (error) {
    throw userError(error, "Görev kaydedilemedi.");
  }
  if (!data) {
    throw new Error("Kayıt bulunamadı.");
  }
}

export async function deleteTask(id: string): Promise<void> {
  if (!isUuid(id)) {
    throw new Error("Kayıt bulunamadı.");
  }
  const { data, error } = await supabase.from("tasks").delete().eq("id", id).select("id").maybeSingle();
  if (error) {
    throw userError(error, "Görev silinemedi.");
  }
  if (!data) {
    throw new Error("Kayıt bulunamadı.");
  }
}

export async function updateTaskStatus(
  taskId: string,
  status: TaskStatus,
  actor: { id: string; role: UserRole },
): Promise<void> {
  if (!isUuid(taskId) || !isUuid(actor.id)) {
    throw new Error("Kayıt bulunamadı.");
  }
  let query = supabase.from("tasks").update({ status }).eq("id", taskId);
  if (actor.role === "calisan") {
    query = query.eq("assignee_id", actor.id);
  }
  const { data, error } = await query.select("id");
  if (error) {
    throw userError(error, "Durum güncellenemedi.");
  }
  if (!data || data.length === 0) {
    throw new Error("Kayıt bulunamadı.");
  }
}
