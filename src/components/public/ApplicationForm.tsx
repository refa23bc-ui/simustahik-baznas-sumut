"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Loader2,
  Send,
  User,
} from "lucide-react";
import {
  ApplicationSubmitSchema,
  type ApplicationSubmitInput,
} from "@/lib/validations/application";
import { SUMUT_REGENCIES } from "@/lib/constants/sumut-regions";
import { submitApplicationAction } from "@/lib/actions/public";
import type { ProgramWithChecklists } from "@/lib/queries/public";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ApplicationFormProps {
  programs: ProgramWithChecklists[];
  initialProgramCode?: string;
}

export function ApplicationForm({
  programs,
  initialProgramCode,
}: ApplicationFormProps) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const defaultProgram =
    programs.find(
      (p) => p.code.toUpperCase() === initialProgramCode?.toUpperCase()
    ) ?? programs[0];

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ApplicationSubmitInput>({
    resolver: zodResolver(ApplicationSubmitSchema),
    defaultValues: {
      program_id: defaultProgram?.id ?? "",
      sub_program: defaultProgram?.sub_programs[0] ?? "",
      applicant_type: "PERORANGAN",
      full_name: "",
      nik: "",
      whatsapp_number: "",
      regency_city: "Kota Medan",
      district: "",
      village: "",
      address_detail: "",
      institution_name: "",
      institution_type: "",
      applicant_position: "",
      institution_permit_no: "",
      requested_amount: 1000000,
      need_description: "",
    },
  });

  const selectedProgramId = watch("program_id");
  const applicantType = watch("applicant_type");

  const selectedProgram = useMemo(
    () => programs.find((p) => p.id === selectedProgramId) ?? defaultProgram,
    [programs, selectedProgramId, defaultProgram]
  );

  const applicableChecklist = useMemo(() => {
    if (!selectedProgram) return [];
    return selectedProgram.checklist_items.filter(
      (item) =>
        item.applicant_type === "ALL" || item.applicant_type === applicantType
    );
  }, [selectedProgram, applicantType]);

  const onProgramChange = (programId: string) => {
    setValue("program_id", programId, { shouldValidate: true });
    const prog = programs.find((p) => p.id === programId);
    setValue("sub_program", prog?.sub_programs[0] ?? "", {
      shouldValidate: true,
    });
  };

  const onSubmit = async (data: ApplicationSubmitInput) => {
    setServerError(null);
    const result = await submitApplicationAction(data);

    if (!result.success) {
      setServerError(result.error);
      if (result.fieldErrors) {
        Object.entries(result.fieldErrors).forEach(([field, msgs]) => {
          if (msgs && msgs[0]) {
            setError(field as keyof ApplicationSubmitInput, {
              message: msgs[0],
            });
          }
        });
      }
      return;
    }

    router.push(`/bukti/${result.data.ticket_code}`);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
      {serverError && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <AlertCircle className="h-5 w-5 shrink-0 text-rose-600 mt-0.5" />
          <p>{serverError}</p>
        </div>
      )}

      {/* 1. Kategori & Program */}
      <Card>
        <CardHeader>
          <CardTitle>1. Pilih Kategori & Program Bantuan</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div>
            <Label>Kategori Pemohon</Label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() =>
                  setValue("applicant_type", "PERORANGAN", {
                    shouldValidate: true,
                  })
                }
                className={`flex h-12 items-center justify-center gap-2 rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${
                  applicantType === "PERORANGAN"
                    ? "border-[#0A4627] bg-[#0A4627] text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <User className="h-4 w-4" />
                Perorangan
              </button>
              <button
                type="button"
                onClick={() =>
                  setValue("applicant_type", "LEMBAGA", {
                    shouldValidate: true,
                  })
                }
                className={`flex h-12 items-center justify-center gap-2 rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${
                  applicantType === "LEMBAGA"
                    ? "border-[#0A4627] bg-[#0A4627] text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <Building2 className="h-4 w-4" />
                Lembaga / Kelompok
              </button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="program_id">Pilar Program BAZNAS Sumut</Label>
              <Select
                id="program_id"
                value={selectedProgramId}
                onChange={(e) => onProgramChange(e.target.value)}
              >
                {programs.map((prog) => (
                  <option key={prog.id} value={prog.id}>
                    {prog.name} ({prog.code})
                  </option>
                ))}
              </Select>
              {errors.program_id && (
                <p className="mt-1 text-xs text-rose-600">
                  {errors.program_id.message}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="sub_program">Sub-Program</Label>
              <Select id="sub_program" {...register("sub_program")}>
                {(selectedProgram?.sub_programs ?? []).map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </Select>
              {errors.sub_program && (
                <p className="mt-1 text-xs text-rose-600">
                  {errors.sub_program.message}
                </p>
              )}
            </div>
          </div>

          {/* Preview Checklist Dinamis */}
          {applicableChecklist.length > 0 && (
            <div className="rounded-xl mint-panel-gradient p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#0A4627] mb-2">
                Pratinjau Berkas Fisik yang Harus Dibawa ke Kantor
              </p>
              <ul className="grid gap-1.5 sm:grid-cols-2">
                {applicableChecklist.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-start gap-2 text-xs text-slate-700"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-700 mt-0.5" />
                    <span>
                      {item.title}
                      {!item.is_mandatory && (
                        <span className="text-slate-500"> (Opsional)</span>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 2. Identitas Pemohon */}
      <Card>
        <CardHeader>
          <CardTitle>
            2.{" "}
            {applicantType === "LEMBAGA"
              ? "Identitas Penanggung Jawab & Lembaga"
              : "Identitas Pemohon (Sesuai KTP)"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="full_name">
                {applicantType === "LEMBAGA"
                  ? "Nama Lengkap Ketua / Penanggung Jawab"
                  : "Nama Lengkap"}
              </Label>
              <Input
                id="full_name"
                placeholder="Contoh: Ahmad Fauzi"
                {...register("full_name")}
              />
              {errors.full_name && (
                <p className="mt-1 text-xs text-rose-600">
                  {errors.full_name.message}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="nik">NIK (16 Digit Angka)</Label>
              <Input
                id="nik"
                inputMode="numeric"
                maxLength={16}
                placeholder="1271xxxxxxxxxxxx"
                className="font-mono tabular-nums"
                {...register("nik")}
              />
              {errors.nik && (
                <p className="mt-1 text-xs text-rose-600">
                  {errors.nik.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <Label htmlFor="whatsapp_number">Nomor WhatsApp Aktif</Label>
            <Input
              id="whatsapp_number"
              inputMode="tel"
              placeholder="081234567890"
              className="font-mono tabular-nums"
              {...register("whatsapp_number")}
            />
            {errors.whatsapp_number && (
              <p className="mt-1 text-xs text-rose-600">
                {errors.whatsapp_number.message}
              </p>
            )}
          </div>

          {applicantType === "LEMBAGA" && (
            <div className="grid gap-4 rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="institution_name">Nama Lembaga / Kelompok</Label>
                <Input
                  id="institution_name"
                  placeholder="Contoh: Yayasan Pendidikan Al-Hidayah"
                  {...register("institution_name")}
                />
                {errors.institution_name && (
                  <p className="mt-1 text-xs text-rose-600">
                    {errors.institution_name.message}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="institution_type">Jenis Lembaga</Label>
                <Select id="institution_type" {...register("institution_type")}>
                  <option value="">-- Pilih Jenis Lembaga --</option>
                  <option value="Yayasan">Yayasan</option>
                  <option value="Sekolah / Madrasah / Pesantren">
                    Sekolah / Madrasah / Pesantren
                  </option>
                  <option value="Masjid / Mushola / BKM">
                    Masjid / Mushola / BKM
                  </option>
                  <option value="Kelompok Usaha / Ternak / Tani">
                    Kelompok Usaha / Ternak / Tani
                  </option>
                  <option value="Komunitas Sosial">Komunitas Sosial</option>
                </Select>
                {errors.institution_type && (
                  <p className="mt-1 text-xs text-rose-600">
                    {errors.institution_type.message}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="applicant_position">
                  Jabatan Penanggung Jawab
                </Label>
                <Input
                  id="applicant_position"
                  placeholder="Contoh: Ketua / Sekretaris / Kepala Sekolah"
                  {...register("applicant_position")}
                />
                {errors.applicant_position && (
                  <p className="mt-1 text-xs text-rose-600">
                    {errors.applicant_position.message}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="institution_permit_no">
                  No. Akta / SK Izin Operasional (Opsional)
                </Label>
                <Input
                  id="institution_permit_no"
                  placeholder="Nomor SK Kemenkumham / Kemenag / Desa"
                  {...register("institution_permit_no")}
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 3. Alamat Domisili Sumatera Utara */}
      <Card>
        <CardHeader>
          <CardTitle>3. Alamat Domisili (Provinsi Sumatera Utara)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <Label htmlFor="regency_city">Kabupaten / Kota</Label>
              <Select id="regency_city" {...register("regency_city")}>
                {SUMUT_REGENCIES.map((reg) => (
                  <option key={reg} value={reg}>
                    {reg}
                  </option>
                ))}
              </Select>
              {errors.regency_city && (
                <p className="mt-1 text-xs text-rose-600">
                  {errors.regency_city.message}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="district">Kecamatan</Label>
              <Input
                id="district"
                placeholder="Contoh: Medan Baru"
                {...register("district")}
              />
              {errors.district && (
                <p className="mt-1 text-xs text-rose-600">
                  {errors.district.message}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="village">Kelurahan / Desa</Label>
              <Input
                id="village"
                placeholder="Contoh: Padang Bulan"
                {...register("village")}
              />
              {errors.village && (
                <p className="mt-1 text-xs text-rose-600">
                  {errors.village.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <Label htmlFor="address_detail">
              Alamat Lengkap (Jalan / Dusun / RT / RW)
            </Label>
            <Textarea
              id="address_detail"
              rows={2}
              placeholder="Contoh: Jl. Jamin Ginting Gg. Melati No. 14, Lingkungan IV"
              {...register("address_detail")}
            />
            {errors.address_detail && (
              <p className="mt-1 text-xs text-rose-600">
                {errors.address_detail.message}
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* 4. Detail Permohonan */}
      <Card>
        <CardHeader>
          <CardTitle>4. Detail Kebutuhan Bantuan</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="requested_amount">
              Estimasi Nominal Kebutuhan (Rp)
            </Label>
            <Input
              id="requested_amount"
              type="number"
              min={1}
              step={1000}
              className="font-mono tabular-nums"
              {...register("requested_amount")}
            />
            {errors.requested_amount && (
              <p className="mt-1 text-xs text-rose-600">
                {errors.requested_amount.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="need_description">
              Penjelasan Singkat Kondisi & Alasan Pengajuan
            </Label>
            <Textarea
              id="need_description"
              rows={4}
              placeholder="Jelaskan kondisi ekonomi/kesehatan/usaha dan rincian penggunaan dana bantuan yang dimohonkan (minimal 20 karakter)..."
              {...register("need_description")}
            />
            {errors.need_description && (
              <p className="mt-1 text-xs text-rose-600">
                {errors.need_description.message}
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl bg-white p-5 border border-slate-200">
        <p className="text-xs text-slate-600 leading-relaxed max-w-xl">
          Dengan mengirim formulir ini, saya menyatakan data yang diisi adalah
          benar dan bersedia menyerahkan berkas fisik asli/fotokopi ke kantor
          BAZNAS Provinsi Sumatera Utara.
        </p>
        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting}
          className="w-full sm:w-auto shrink-0"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Memproses...
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              Kirim Pengajuan
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
