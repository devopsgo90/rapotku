import { listSubjectsAdmin } from "@/lib/subjects-service";
import { SubjectsAdminClient } from "@/components/subjects-admin-client";

export const instant = false;

export default async function SubjectsPage() {
  const subjects = await listSubjectsAdmin();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Mata Pelajaran</h1>
        <p className="mt-1 text-sm text-slate-500">
          Tambah, ubah nama, atau hapus daftar pelajaran yang dinilai.
        </p>
      </div>
      <SubjectsAdminClient subjects={subjects} />
    </div>
  );
}
