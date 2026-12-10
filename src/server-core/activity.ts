export type ActivityEntry = {
  project_id: string;
  actor_id: string;
  action: string;
  entity_type: string;
  entity_id?: string;
  version_id?: string;
};

export async function logActivity(_entry: ActivityEntry): Promise<void> {
  void _entry;
  return;
}
