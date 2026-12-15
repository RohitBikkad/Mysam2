"use client";

import * as React from "react";
import { useAppStore } from "@/store/useAppStore";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ServiceIcon } from "@/components/shared/ServiceIcon";

export default function AdminServicesPage() {
  const services = useAppStore((s) => s.services);
  const updateServiceConfig = useAppStore((s) => s.updateServiceConfig);
  const pushToast = useAppStore((s) => s.pushToast);

  const proposalCount = services.filter((s) => s.inProposal).length;
  const roadmapCount = services.filter((s) => s.isRoadmap).length;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-[#262324]">
          Services, Scope &amp; Commission Config
        </h1>
        <p className="text-xs text-stone-600">
          {proposalCount} services carry the <strong>In proposal</strong> tag (shown only here in Admin; Vaccination is nested inside Pet Health Check-up). {roadmapCount} out-of-quote directories carry the <strong>Roadmap</strong> pill.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {services.map((srv) => (
          <Card key={srv.id} className="p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-3">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${srv.accentBg} ${srv.accentText}`}
                >
                  <ServiceIcon name={srv.iconName} className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <h2 className="text-sm font-bold text-[#262324]">{srv.name}</h2>
                    {srv.inProposal ? (
                      <Badge variant="cyan">In proposal</Badge>
                    ) : (
                      <Badge variant="muted">Roadmap</Badge>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-stone-500">{srv.description}</p>
                </div>
              </div>

              <label className="inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={srv.active}
                  onChange={() => {
                    updateServiceConfig(srv.id, { active: !srv.active });
                    pushToast({
                      title: `${srv.name} ${!srv.active ? "enabled" : "disabled"}`,
                      tone: "info",
                    });
                  }}
                  className="h-4 w-4 accent-[#007A9E]"
                />
                Active
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2.5 border-t border-[#E8E2D9] pt-3 text-xs">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-stone-500">
                  Base Starting Price (₹)
                </label>
                <Input
                  type="number"
                  value={srv.startingPrice ?? 0}
                  onChange={(e) =>
                    updateServiceConfig(srv.id, {
                      startingPrice: Number(e.target.value),
                    })
                  }
                  className="min-h-[36px] text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-stone-500">
                  Platform Commission (%)
                </label>
                <Input
                  type="number"
                  value={srv.commissionPct}
                  onChange={(e) =>
                    updateServiceConfig(srv.id, {
                      commissionPct: Number(e.target.value),
                    })
                  }
                  className="min-h-[36px] text-xs"
                />
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

