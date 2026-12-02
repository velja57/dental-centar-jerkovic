import type { Metadata } from "next";
import { DiplomaEditor } from "@/components/admin/DiplomaEditor";
import { PageHeader } from "@/components/admin/ui";
import { clinic } from "@/content/clinic";
import { team } from "@/content/team";
import { requireSession } from "@/lib/auth";
import { getActiveDoctors } from "@/lib/public-data";
import { doctorTitle } from "@/lib/site";
import { nowInClinic } from "@/lib/time";

export const metadata: Metadata = { title: "Diploma hrabrosti" };

export default async function DiplomaPage() {
  const s = await requireSession();
  const docs = await getActiveDoctors();
  const names = docs.map((d) => doctorTitle(d.name, "sr"));
  // Podrazumevano potpisuje ulogovani doktor, inače dečji stomatolog
  const kidsDoc = team.find((m) => m.specialty === "pedijatrija");
  const me = docs.find((d) => d.id === s.id) ?? docs.find((d) => d.slug === kidsDoc?.slug) ?? docs[0];
  const [y, m, d] = nowInClinic().date.split("-").map(Number);

  return (
    <>
      <div className="print:hidden">
        <PageHeader
          title="Diploma hrabrosti"
          subtitle="Za decu posle pregleda: dete je ponosno, roditelj je fotografiše i deli, a dete se raduje sledećem dolasku. Format A5, položeno."
        />
      </div>
      <DiplomaEditor doctors={names} defaultDoctor={me ? doctorTitle(me.name, "sr") : ""} clinicName={clinic.name} today={`${d}. ${m}. ${y}.`} />
    </>
  );
}
