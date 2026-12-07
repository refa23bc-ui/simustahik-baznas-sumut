"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Trash2 } from "lucide-react";
import {
  deleteChecklistItemAction,
  upsertChecklistItemAction,
} from "@/lib/actions/staff";
import type { ChecklistItem, ChecklistScope, Program } from "@/types/database";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface MasterProgramsEditorProps {
  programs: Array<Program & { checklist_items: ChecklistItem[] }>;
}

export function MasterProgramsEditor({ programs }: MasterProgramsEditorProps) {
  const router = useRouter();
  const [selectedProgramId, setSelectedProgramId] = useState(
    programs[0]?.id ?? ""
  );
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [applicantType, setApplicantType] = useState<ChecklistScope>("ALL");
  const [isMandatory, setIsMandatory] = useState(true);
  const [sortOrder, setSortOrder] = useState(20);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const selectedProgram = programs.find((p) => p.id === selectedProgramId);

  const handleAddChecklist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProgramId) return;
    setFeedback(null);
    setSubmitting(true);

    const res = await upsertChecklistItemAction({
      program_id: selectedProgramId,
      title,
      description,
      applicant_type: applicantType,
      is_mandatory: isMandatory,
      is_active: true,
      sort_order: sortOrder,
    });
    setSubmitting(false);

    if (!res.success) {
      setFeedback(res.error);
      return;
    }

    setTitle("");
    setDescription("");
    setFeedback("Syarat berkas baru berhasil ditambahkan.");
    router.refresh();
  };

  const handleToggleActive = async (item: ChecklistItem) => {
    await upsertChecklistItemAction({
      id: item.id,
      program_id: item.program_id,
      title: item.title,
      description: item.description ?? "",
      applicant_type: item.applicant_type,
      is_mandatory: item.is_mandatory,
      is_active: !item.is_active,
      sort_order: item.sort_order,
    });
    router.refresh();
  };

  const handleDelete = async (id: string) => {
    await deleteChecklistItemAction(id);
    router.refresh();
  };

  return (
    <div className="space-y-5">
      {/* Program Tabs */}
      <div className="flex flex-wrap gap-2">
        {programs.map((prog) => (
          <button
            key={prog.id}
            type="button"
            onClick={() => setSelectedProgramId(prog.id)}
            className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors cursor-pointer ${
              prog.id === selectedProgramId
                ? "bg-[#0A4627] text-white"
                : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
            }`}
          >
            {prog.name} ({prog.checklist_items.length})
          </button>
        ))}
      </div>

      {selectedProgram && (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Existing Checklist Items */}
          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle>
                Daftar Syarat Berkas — {selectedProgram.name}
              </CardTitle>
              <p className="text-xs text-slate-500 mt-0.5">
                Perubahan di sini hanya berlaku untuk pengajuan baru (tidak
                mengubah snapshot tiket yang sudah masuk).
              </p>
            </CardHeader>
            <CardContent className="space-y-3">
              {selectedProgram.checklist_items.map((item) => (
                <div
                  key={item.id}
                  className={`flex flex-col gap-3 rounded-xl border p-3.5 sm:flex-row sm:items-center sm:justify-between ${
                    item.is_active
                      ? "border-slate-200 bg-white"
                      : "border-slate-100 bg-slate-50 opacity-60"
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-slate-900">
                        {item.title}
                      </span>
                      <Badge className="bg-slate-100 text-slate-700 border-slate-200">
                        {item.applicant_type}
                      </Badge>
                      <Badge
                        className={
                          item.is_mandatory
                            ? "bg-emerald-100 text-[#0A4627] border-emerald-200"
                            : "bg-slate-100 text-slate-500 border-slate-200"
                        }
                      >
                        {item.is_mandatory ? "Wajib" : "Opsional"}
                      </Badge>
                    </div>
                    {item.description && (
                      <p className="text-xs text-slate-500">
                        {item.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleToggleActive(item)}
                    >
                      {item.is_active ? "Nonaktifkan" : "Aktifkan"}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(item.id)}
                      className="text-rose-600 hover:bg-rose-50"
                      title="Hapus syarat"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Add New Checklist Item */}
          <Card className="lg:col-span-5 h-fit">
            <CardHeader>
              <CardTitle>Tambah Syarat Berkas Baru</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddChecklist} className="space-y-4">
                <div>
                  <Label htmlFor="title">Nama Dokumen / Syarat</Label>
                  <Input
                    id="title"
                    required
                    placeholder="Contoh: Surat Keterangan DTKS"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>

                <div>
                  <Label htmlFor="description">Keterangan (Opsional)</Label>
                  <Input
                    id="description"
                    placeholder="Penjelasan singkat bagi pemohon"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="applicant_type">Berlaku Untuk</Label>
                    <Select
                      id="applicant_type"
                      value={applicantType}
                      onChange={(e) =>
                        setApplicantType(e.target.value as ChecklistScope)
                      }
                    >
                      <option value="ALL">Semua (ALL)</option>
                      <option value="PERORANGAN">Perorangan</option>
                      <option value="LEMBAGA">Lembaga</option>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="sort_order">Urutan</Label>
                    <Input
                      id="sort_order"
                      type="number"
                      min={0}
                      value={sortOrder}
                      onChange={(e) => setSortOrder(Number(e.target.value))}
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isMandatory}
                    onChange={(e) => setIsMandatory(e.target.checked)}
                    className="h-4 w-4 accent-[#0A4627]"
                  />
                  Syarat Wajib (Harus dicentang sebelum Berkas Lengkap)
                </label>

                {feedback && (
                  <p className="text-xs font-medium text-[#0A4627]">
                    {feedback}
                  </p>
                )}

                <Button type="submit" disabled={submitting} className="w-full">
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Plus className="h-4 w-4" />
                  )}
                  Tambah Syarat ke {selectedProgram.name}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
