"use client";

import * as React from "react";
import { MapPin, Plus, Shield, UserPlus } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import type { StaffMember } from "@/mock/types";

export default function VendorTeamPage() {
  const vendors = useAppStore((s) => s.vendors);
  const activeVendorId = useAppStore((s) => s.activeVendorId);
  const addVendorStaff = useAppStore((s) => s.addVendorStaff);
  const pushToast = useAppStore((s) => s.pushToast);

  const vendor = vendors.find((v) => v.id === activeVendorId) || vendors[0];
  const [modalOpen, setModalOpen] = React.useState(false);
  const [name, setName] = React.useState("");
  const [role, setRole] = React.useState<StaffMember["role"]>("Senior Specialist");
  const [specialty, setSpecialty] = React.useState("");
  const [phone, setPhone] = React.useState("+91 98200 12345");

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#262324]">
            Team Members &amp; Branches
          </h1>
          <p className="text-xs text-stone-600">
            Role-based access permissions across {vendor.name}
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" /> Add Team Member
        </Button>
      </div>

      {/* Branches */}
      <Card className="p-4 flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold text-stone-500 mr-2">Active Branches:</span>
        {vendor.branches.map((br) => (
          <Badge key={br} variant="cyan">
            <MapPin className="h-3 w-3" /> {br}
          </Badge>
        ))}
      </Card>

      {/* Staff Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {vendor.staff.map((st) => (
          <Card key={st.id} className="p-4 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-[#262324]">{st.name}</h2>
                <p className="text-xs text-stone-500">
                  {st.specialty} • {st.branch}
                </p>
                <p className="text-[11px] text-stone-400 mt-0.5">{st.phone}</p>
              </div>
              <Badge variant={st.role === "Owner" ? "orange" : "green"}>
                {st.role}
              </Badge>
            </div>
            <div className="flex flex-wrap gap-1.5 border-t border-[#E8E2D9] pt-2.5">
              {st.permissions.map((perm) => (
                <Badge key={perm} variant="outline" className="text-[11px]">
                  <Shield className="h-3 w-3 text-[#007A9E]" /> {perm}
                </Badge>
              ))}
            </div>
          </Card>
        ))}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Team Member"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return;
            addVendorStaff(vendor.id, {
              id: `st-${Date.now()}`,
              name: name.trim(),
              role,
              specialty: specialty.trim() || "Pet Care Specialist",
              phone,
              branch: vendor.branches[0] || vendor.locality,
              permissions:
                role === "Owner"
                  ? ["All Access"]
                  : role === "Manager"
                  ? ["Calendar", "CRM", "Orders", "Finance"]
                  : ["Calendar", "CRM"],
            });
            setName("");
            setSpecialty("");
            setModalOpen(false);
            pushToast({ title: `${name} added to team`, tone: "success" });
          }}
          className="space-y-3"
        >
          <Input
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <Select
            value={role}
            onChange={(e) => setRole(e.target.value as StaffMember["role"])}
          >
            <option value="Manager">Manager</option>
            <option value="Senior Specialist">Senior Specialist</option>
            <option value="Front Desk">Front Desk</option>
          </Select>
          <Input
            placeholder="Specialty (e.g. Feline Grooming)"
            value={specialty}
            onChange={(e) => setSpecialty(e.target.value)}
          />
          <Input
            placeholder="+91 Phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <Button type="submit" className="w-full">
            <UserPlus className="h-4 w-4" /> Save Member
          </Button>
        </form>
      </Modal>
    </div>
  );
}

